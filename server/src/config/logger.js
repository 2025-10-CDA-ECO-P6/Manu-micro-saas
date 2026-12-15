const pino = require('pino');
const config = require('./index');

// RGPD : aucune donnée sensible dans les logs (mots de passe, tokens, coordonnées GPS).
// Les champs listés ici sont remplacés par "[REDACTED]" où qu'ils apparaissent (jusqu'à 2 niveaux).
const SENSITIVE_KEYS = [
  'password',
  'motDePasse',
  'mot_de_passe',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'latitude',
  'longitude',
  'lat',
  'lng',
  'coords',
  'position',
];

const REDACT_PATHS = [
  ...SENSITIVE_KEYS,
  ...SENSITIVE_KEYS.map((key) => `*.${key}`),
  ...SENSITIVE_KEYS.map((key) => `*.*.${key}`),
];

function buildLogger({ level, stream } = {}) {
  return pino(
    {
      level,
      redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
      base: { service: 'kruse-api' },
      timestamp: pino.stdTimeFunctions.isoTime,
    },
    stream,
  );
}

const logger = buildLogger({ level: config.NODE_ENV === 'test' ? 'silent' : config.LOG_LEVEL });

module.exports = logger;
module.exports.buildLogger = buildLogger;
