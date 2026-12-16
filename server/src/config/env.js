const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');

// Charge server/.env en développement (Node 24 le fait nativement, sans dotenv).
// En test, les variables viennent de tests/setup-env.js ; en production, de l'hébergeur.
const envFile = path.resolve(__dirname, '../../.env');
if (process.env.NODE_ENV !== 'test' && fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  // Origines autorisées pour CORS, séparées par des virgules.
  // L'app iOS native n'envoie pas d'en-tête Origin : CORS ne concerne que les clients web (Expo web, Adminer…).
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:8081')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),

  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
  // Anti brute-force sur POST /auth/login : échecs autorisés par IP et par fenêtre (15 min).
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),

  // Access token JWT signé (HS256). Secret long et aléatoire : openssl rand -base64 48
  JWT_ACCESS_SECRET: z.string().min(32, 'doit faire au moins 32 caractères'),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default('15m'),
  // Refresh token opaque (aléatoire, stocké haché en base) : seule sa durée est configurable.
  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),
});

function loadEnv(source = process.env) {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')} : ${issue.message}`)
      .join('\n');
    throw new Error(`Configuration invalide, le serveur ne peut pas démarrer :\n${details}`);
  }
  return Object.freeze(result.data);
}

module.exports = { loadEnv, envSchema };
