/**
 * Variables d'environnement de l'app.
 * Expo n'expose au code que les variables préfixées `EXPO_PUBLIC_` : elles sont copiées
 * dans le bundle JavaScript au build, elles ne doivent donc jamais contenir de secret.
 *
 * Simulateur : `localhost` désigne le Mac. iPhone physique : il faut l'IP locale du Mac
 * (ex. http://192.168.1.20:3000), à mettre dans mobile/.env (voir .env.example).
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
