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

// Limite globale par IP. Une limite plus stricte sera posée sur /auth/login (5 essais / 15 min).
const globalRateLimit = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  limit: config.RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler(req, res, next) {
    next(new AppError(429, 'TOO_MANY_REQUESTS', 'Trop de requêtes, réessayez plus tard'));
  },
});

module.exports = { helmetMiddleware, corsMiddleware, globalRateLimit };
