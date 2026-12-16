const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const config = require('../config');
const AppError = require('../utils/AppError');

const helmetMiddleware = helmet();

const corsMiddleware = cors({
  origin(origin, callback) {
    // Pas d'en-tête Origin : app iOS native, curl, tests → autorisé.
    if (!origin || config.CORS_ORIGINS.includes(origin)) return callback(null, true);
    return callback(AppError.forbidden(`Origine non autorisée : ${origin}`));
  },
  credentials: true,
});

const tooManyRequests = (message) => (req, res, next) =>
  next(new AppError(429, 'TOO_MANY_REQUESTS', message));

// Limite globale par IP.
const globalRateLimit = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  limit: config.RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyRequests('Trop de requêtes, réessayez plus tard'),
});

// Anti brute-force sur POST /auth/login : 5 échecs par IP sur 15 minutes.
// Les connexions réussies ne sont pas comptées (un rider qui se reconnecte n'est pas bloqué).
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.LOGIN_RATE_LIMIT_MAX,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyRequests('Trop de tentatives de connexion, réessayez dans 15 minutes'),
});

module.exports = { helmetMiddleware, corsMiddleware, globalRateLimit, loginRateLimit };
