const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { verifyAccessToken } = require('../services/token.service');

/**
 * Protège une route : exige "Authorization: Bearer <accessToken>".
 * - 401 TOKEN_EXPIRED : l'app mobile appelle alors /auth/refresh puis rejoue la requête.
 * - 401 UNAUTHORIZED : token absent, mal formé ou falsifié.
 * - 403 ACCOUNT_SUSPENDED : vérifié en base à chaque requête, sans attendre l'expiration du token.
 * Renseigne req.user = { id, role } (rôle relu en base, donc toujours à jour).
 */
async function authenticate(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('Authentification requise');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Le token d’accès a expiré');
    }
    throw AppError.unauthorized('Token d’accès invalide');
  }

  const user = await prisma.utilisateur.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, statut: true },
  });
  // Compte supprimé depuis l'émission du token.
  if (!user) throw AppError.unauthorized('Token d’accès invalide');
  if (user.statut === 'SUSPENDU') {
    throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Ce compte est suspendu');
  }

  req.user = { id: user.id, role: user.role };
  next();
}

/**
 * À placer après authenticate : requireRole('ADMIN') → 403 si le rôle ne correspond pas.
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) throw AppError.unauthorized('Authentification requise');
    if (!roles.includes(req.user.role)) throw AppError.forbidden('Droits insuffisants');
    next();
  };
}

module.exports = { authenticate, requireRole };
