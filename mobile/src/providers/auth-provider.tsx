import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { setSessionListeners } from '@/lib/api-client';
import { tokenStorage } from '@/lib/token-storage';
import { authApi } from '@/services/auth-api';
import type { AuthResponse, User } from '@/types/auth';
import type { SignInValues, SignUpValues } from '@/validators/auth';

/**
 * 'restoring' : au lancement, on relit la session dans le Keychain (le splash reste affiché).
 * Une union de littéraux rend les états impossibles… impossibles : pas de booléens contradictoires.
 */
export type AuthStatus = 'restoring' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: AuthStatus;
  /** Raccourci gardé depuis KS-27 : la navigation n'a pas eu à changer. */
  isSignedIn: boolean;
  user: User | null;
  signIn: (values: SignInValues) => Promise<void>;
  signUp: (values: SignUpValues) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('restoring');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Le client HTTP prévient l'app quand il renouvelle ou perd la session (Séquences 01 et 17).
    setSessionListeners({
      onRefreshed: setUser,
      onExpired: () => {
        setUser(null);
        setStatus('signedOut');
      },
    });

    // Restauration de la session au lancement.
    // `cancelled` : si le composant disparaît avant la fin, on ne modifie plus son état.
    let cancelled = false;
    (async () => {
      const session = await tokenStorage.load();
      if (cancelled) return;
      if (!session) {
        setStatus('signedOut');
        return;
      }

      // On affiche tout de suite l'utilisateur enregistré (l'app reste utilisable hors ligne)…
      setUser(session.user);
      setStatus('signedIn');

      // …puis on le met à jour. Un jeton d'accès expiré est renouvelé par l'intercepteur ;
      // si le refresh est impossible, `onExpired` déconnecte. Hors ligne : on garde la session.
      try {
        const freshUser = await authApi.me();
        if (!cancelled) {
          setUser(freshUser);
          await tokenStorage.save(session.tokens, freshUser);
        }
      } catch {
        // Déjà géré par l'intercepteur (session expirée) ou sans gravité (réseau).
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Connexion et inscription se terminent de la même façon : on mémorise la session.
  const startSession = async (response: AuthResponse) => {
    await tokenStorage.save(response, response.user);
    setUser(response.user);
    setStatus('signedIn');
  };

  const value: AuthContextValue = {
    status,
    isSignedIn: status === 'signedIn',
    user,
    signIn: async (values) => startSession(await authApi.login(values)),
    signUp: async (values) => startSession(await authApi.register(values)),
    signOut: async () => {
      const refreshToken = tokenStorage.getRefreshToken();
      // On déconnecte localement d'abord : l'utilisateur n'attend pas le réseau.
      await tokenStorage.clear();
      setUser(null);
      setStatus('signedOut');
      // Puis on révoque le jeton côté serveur. Un échec (hors ligne) n'empêche pas la déconnexion.
      authApi.logout(refreshToken).catch(() => {});
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook d'accès à l'authentification. Lève une erreur claire s'il est utilisé hors de l'AuthProvider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un <AuthProvider>');
  }
  return context;
}
