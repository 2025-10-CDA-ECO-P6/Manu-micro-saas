import * as SecureStore from 'expo-secure-store';

import type { Tokens, User } from '@/types/auth';

/**
 * Stockage de la session.
 *
 * SecureStore chiffre les données dans le Keychain d'iOS : un autre programme ne peut pas
 * les lire, contrairement à AsyncStorage (fichier en clair dans le dossier de l'app).
 * Les jetons y vont donc obligatoirement.
 *
 * Une copie en mémoire évite de relire le Keychain à chaque requête (lecture asynchrone et lente).
 */
const KEYS = {
  accessToken: 'kruse.access-token',
  refreshToken: 'kruse.refresh-token',
  user: 'kruse.user',
} as const;

let memory: { tokens: Tokens; user: User } | null = null;

export const tokenStorage = {
  /** Relit la session au lancement de l'app. `null` : personne n'est connecté sur cet appareil. */
  async load(): Promise<{ tokens: Tokens; user: User } | null> {
    const [accessToken, refreshToken, userJson] = await Promise.all([
      SecureStore.getItemAsync(KEYS.accessToken),
      SecureStore.getItemAsync(KEYS.refreshToken),
      SecureStore.getItemAsync(KEYS.user),
    ]);
    if (!accessToken || !refreshToken || !userJson) return null;

    try {
      // `as User` : on affirme le type, car JSON.parse renvoie `any`. Sans risque ici,
      // la valeur a été écrite par `save` ; elle est de toute façon rafraîchie par /auth/me.
      memory = { tokens: { accessToken, refreshToken }, user: JSON.parse(userJson) as User };
      return memory;
    } catch {
      await this.clear();
      return null;
    }
  },

  async save(tokens: Tokens, user: User): Promise<void> {
    memory = { tokens, user };
    await Promise.all([
      SecureStore.setItemAsync(KEYS.accessToken, tokens.accessToken),
      SecureStore.setItemAsync(KEYS.refreshToken, tokens.refreshToken),
      SecureStore.setItemAsync(KEYS.user, JSON.stringify(user)),
    ]);
  },

  async clear(): Promise<void> {
    memory = null;
    await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
  },

  getAccessToken: () => memory?.tokens.accessToken ?? null,
  getRefreshToken: () => memory?.tokens.refreshToken ?? null,
};
