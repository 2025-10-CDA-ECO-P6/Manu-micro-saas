/**
 * Types des réponses de l'API d'authentification (server/src/services/auth.service.js).
 * Ils décrivent le contrat entre l'app et l'API : si l'API change, TypeScript signale
 * tous les endroits de l'app à adapter.
 */

/** Union de littéraux : `role` ne peut valoir que l'une de ces deux chaînes. */
export type Role = 'RIDER' | 'ADMIN';
export type StyleRide = 'SPORTIF' | 'PEINARD' | 'COL' | 'TOURING';

/** Utilisateur tel que renvoyé par l'API (jamais le mot de passe). */
export interface User {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: Role;
  /** `string | null` : le champ est toujours présent, mais peut être vide. */
  avatar: string | null;
  styleRide: StyleRide | null;
  moto: string | null;
  /** Les dates voyagent en JSON sous forme de texte ISO 8601. */
  createdAt: string;
}

/** Jetons de session. */
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** Réponse de /auth/login, /auth/register et /auth/refresh. */
export interface AuthResponse extends Tokens {
  user: User;
  tokenType: 'Bearer';
  /** Durée de vie du jeton d'accès, ex. "15m". */
  expiresIn: string;
}

/** Corps d'erreur commun à toute l'API (server/src/middlewares/errorHandler.js). */
export interface ApiErrorBody {
  code: string;
  message: string;
  details?: { field: string; message: string }[];
}
