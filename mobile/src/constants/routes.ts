/**
 * Toutes les routes de l'app au même endroit : aucune chaîne de navigation écrite en dur ailleurs.
 * Les chemins correspondent aux fichiers de src/app/ (les groupes entre parenthèses n'apparaissent pas dans l'URL).
 */
export const ROUTES = {
  // Écrans publics (utilisateur non connecté)
  onboarding: '/onboarding',
  signIn: '/sign-in',
  signUp: '/sign-up',
  forgotPassword: '/forgot-password',

  // Onglets
  home: '/',
  map: '/map',
  create: '/create',
  messages: '/messages',
  profile: '/profile',
  notifications: '/notifications',

  // Écrans empilés au-dessus des onglets. Une fonction, car l'URL dépend d'un identifiant.
  ride: (id: string) => ({ pathname: '/ride/[id]', params: { id } }) as const,
  conversation: (id: string) => ({ pathname: '/conversation/[id]', params: { id } }) as const,
} as const;
