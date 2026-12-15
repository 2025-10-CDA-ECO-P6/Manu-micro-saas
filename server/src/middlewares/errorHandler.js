const { ZodError } = require('zod');
const AppError = require('../utils/AppError');
const config = require('../config');
const logger = require('../config/logger');

/**
 * Format de réponse uniforme pour toutes les erreurs :
 * { "error": { "code": "NOT_FOUND", "message": "...", "details": [...] } }
 * Jamais de stack trace en production.
 */
// eslint-disable-next-line no-unused-vars -- Express reconnaît un gestionnaire d'erreurs à ses 4 paramètres
function errorHandler(err, req, res, next) {
  let status = 500;
  let body = { code: 'INTERNAL_ERROR', message: 'Une erreur interne est survenue' };

  if (err instanceof AppError) {
    status = err.statusCode;
    body = { code: err.code, message: err.message };
    if (err.details) body.details = err.details;
  } else if (err instanceof ZodError) {
    status = 400;
    body = {
      code: 'VALIDATION_ERROR',
      message: 'Données invalides',
      details: err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    };
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    body = { code: 'INVALID_JSON', message: 'Le corps de la requête n’est pas un JSON valide' };
  } else if (err.type === 'entity.too.large') {
    status = 413;
    body = { code: 'PAYLOAD_TOO_LARGE', message: 'Le corps de la requête est trop volumineux' };
  }

  if (status >= 500) {
    // Le logger masque les champs sensibles ; on ne logge ni le body ni les en-têtes de la requête.
    logger.error({ err, method: req.method, path: req.path }, 'Erreur non gérée');
    if (config.NODE_ENV !== 'production') {
      body.debug = { message: err.message, stack: err.stack };
    }
  }

  res.status(status).json({ error: body });
}

module.exports = errorHandler;
