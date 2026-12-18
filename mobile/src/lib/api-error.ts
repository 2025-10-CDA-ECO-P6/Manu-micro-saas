import { isAxiosError } from 'axios';

import type { ApiErrorBody } from '@/types/auth';

/** Erreur prête à afficher : un message général et, éventuellement, une erreur par champ. */
export interface DisplayableError {
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
}

/**
 * Messages de l'app pour les codes d'erreur de l'API.
 * L'interface tutoie l'utilisateur ; l'API, elle, vouvoie : c'est l'app qui choisit le ton.
 */
const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect.',
  TOO_MANY_REQUESTS: 'Trop de tentatives. Réessaie dans quelques minutes.',
  ACCOUNT_SUSPENDED: 'Ce compte est suspendu.',
  CONFLICT: 'Un compte existe déjà avec cet email.',
  VALIDATION_ERROR: 'Certains champs sont invalides.',
};

const NETWORK_MESSAGE = 'Impossible de joindre le serveur. Vérifie ta connexion.';
const UNKNOWN_MESSAGE = 'Une erreur est survenue. Réessaie.';

/**
 * Transforme n'importe quelle erreur en message lisible.
 * `unknown` : en TypeScript, ce qu'attrape un `catch` peut être n'importe quoi.
 * On doit donc vérifier sa nature (`isAxiosError`) avant d'y lire quoi que ce soit.
 */
export function toDisplayableError(error: unknown): DisplayableError {
  if (!isAxiosError<{ error?: ApiErrorBody }>(error)) {
    return { code: 'UNKNOWN', message: UNKNOWN_MESSAGE, fieldErrors: {} };
  }

  // Pas de réponse : serveur éteint, mauvaise URL, pas de réseau ou délai dépassé.
  if (!error.response) {
    return { code: 'NETWORK_ERROR', message: NETWORK_MESSAGE, fieldErrors: {} };
  }

  const body = error.response.data?.error;
  if (!body) return { code: 'UNKNOWN', message: UNKNOWN_MESSAGE, fieldErrors: {} };

  const fieldErrors: Record<string, string> = {};
  for (const detail of body.details ?? []) {
    fieldErrors[detail.field] = detail.message;
  }

  return { code: body.code, message: MESSAGES[body.code] ?? body.message, fieldErrors };
}
