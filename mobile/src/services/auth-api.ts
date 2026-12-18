import { api } from '@/lib/api-client';
import type { AuthResponse, User } from '@/types/auth';
import type { SignInValues, SignUpValues } from '@/validators/auth';

/** Appels à l'API d'authentification. Les écrans ne parlent jamais à Axios directement. */
export const authApi = {
  async login(values: SignInValues): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', values);
    return data;
  },

  async register(values: SignUpValues): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', values);
    return data;
  },

  /** Révoque le refresh token côté serveur. */
  async logout(refreshToken: string | null): Promise<void> {
    await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
  },

  async me(): Promise<User> {
    // `<{ user: User }>` : le générique indique à Axios la forme de `data`.
    const { data } = await api.get<{ user: User }>('/auth/me');
    return data.user;
  },
};
