import axios, {
  create,
  isAxiosError,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { API_URL } from '@/config/env';
import { tokenStorage } from '@/lib/token-storage';
import type { AuthResponse, User } from '@/types/auth';

const TIMEOUT_MS = 10_000;

/** Client HTTP de l'app : toutes les requêtes vers l'API passent par lui. */
export const api = create({ baseURL: API_URL, timeout: TIMEOUT_MS });

/**
 * Prévient l'AuthProvider des changements de session décidés ici, hors de React.
 * L'AuthProvider remplit ces fonctions au démarrage (voir `setSessionListeners`).
 */
interface SessionListeners {
  /** Le refresh a réussi : l'API a renvoyé l'utilisateur à jour. */
  onRefreshed: (user: User) => void;
  /** Le refresh est impossible (jeton expiré ou révoqué) : il faut se reconnecter. */
  onExpired: () => void;
}

let listeners: SessionListeners = { onRefreshed: () => {}, onExpired: () => {} };

export function setSessionListeners(next: SessionListeners) {
  listeners = next;
}

// 1. Avant chaque requête : ajoute le jeton d'accès s'il existe.
api.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Routes où un 401 ne signifie pas « jeton expiré » (ex. mauvais mot de passe) : pas de refresh.
const ROUTES_WITHOUT_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

/**
 * Le refresh en cours, partagé par toutes les requêtes qui reçoivent un 401 en même temps.
 * C'est la « file d'attente » de la Séquence 01 : la première requête lance le refresh,
 * les suivantes attendent la même promesse au lieu d'en lancer un chacune.
 * Indispensable, car l'API fait tourner les refresh tokens : un second refresh avec
 * l'ancien jeton serait vu comme un vol et révoquerait toutes les sessions.
 */
let refreshInFlight: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new SessionExpiredError();

  try {
    // `axios.post` et non `api.post` : sans nos intercepteurs, sinon un 401 ici relancerait un refresh.
    const { data } = await axios.post<AuthResponse>(
      `${API_URL}/auth/refresh`,
      { refreshToken },
      { timeout: TIMEOUT_MS },
    );
    await tokenStorage.save(data, data.user);
    listeners.onRefreshed(data.user);
    return data.accessToken;
  } catch (error) {
    // 401 / 403 : session invalide (expirée, révoquée, compte suspendu).
    // Erreur réseau : on ne déconnecte pas, l'utilisateur est peut-être juste hors ligne.
    if (isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
      throw new SessionExpiredError();
    }
    throw error;
  }
}

/** Erreur dédiée : permet de distinguer « session finie » d'une simple coupure réseau. */
export class SessionExpiredError extends Error {
  constructor() {
    super('Session expirée, reconnecte-toi');
    this.name = 'SessionExpiredError';
  }
}

/** On marque la requête rejouée pour ne jamais la rejouer deux fois (pas de boucle infinie). */
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// 2. Après chaque réponse : sur un 401, renouvelle le jeton puis rejoue la requête.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const shouldRefresh =
      error.response?.status === 401 &&
      original !== undefined &&
      !original._retried &&
      !ROUTES_WITHOUT_REFRESH.includes(original.url ?? '');

    if (!shouldRefresh) throw error;

    original._retried = true;
    try {
      // `??=` : n'affecte que si la valeur est null. Un seul refresh à la fois.
      refreshInFlight ??= refreshAccessToken().finally(() => {
        refreshInFlight = null;
      });
      const accessToken = await refreshInFlight;
      original.headers.Authorization = `Bearer ${accessToken}`;
      return api(original);
    } catch (refreshError) {
      // Séquence 17 : refresh impossible → on vide la session, la navigation renvoie vers l'accueil public.
      if (refreshError instanceof SessionExpiredError) {
        await tokenStorage.clear();
        listeners.onExpired();
      }
      throw refreshError;
    }
  },
);
