/**
 * Erreur métier prévue : renvoyée telle quelle au client par le gestionnaire d'erreurs.
 * Toute autre erreur est traitée comme une erreur interne (500) au message masqué en production.
 */
class AppError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message = 'Requête invalide', details) {
    return new AppError(400, 'BAD_REQUEST', message, details);
  }

  static unauthorized(message = 'Authentification requise') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Accès refusé') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Ressource introuvable') {
    return new AppError(404, 'NOT_FOUND', message);
  }

  static conflict(message = 'Conflit avec une ressource existante') {
    return new AppError(409, 'CONFLICT', message);
  }
}

module.exports = AppError;
