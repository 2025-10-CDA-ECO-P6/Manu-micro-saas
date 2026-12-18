import { createContext, useContext, useState, type ReactNode } from 'react';

/**
 * État d'authentification de l'app.
 * KS-27 : simulé en mémoire pour piloter la navigation.
 * KS-28 : branché sur l'API (connexion, jetons dans SecureStore, rafraîchissement).
 */
interface AuthContextValue {
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState(false);

  return (
    <AuthContext.Provider
      value={{
        isSignedIn,
        signIn: () => setIsSignedIn(true),
        signOut: () => setIsSignedIn(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook d'accès à l'authentification. Lève une erreur claire s'il est utilisé hors de l'AuthProvider. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un <AuthProvider>');
  }
  return context;
}
