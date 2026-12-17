const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const prisma = require('../config/prisma');

const DAY_MS = 24 * 60 * 60 * 1000;

// Access token : JWT court (15 min) transmis dans Authorization: Bearer. Payload minimal : id et rôle.
function signAccessToken(user) {
  return jwt.sign({ role: user.role }, config.JWT_ACCESS_SECRET, {
    subject: user.id,
    expiresIn: config.JWT_ACCESS_EXPIRES_IN,
    algorithm: 'HS256',
  });
}

// Le refresh token est une chaîne aléatoire opaque : seul son hash SHA-256 est stocké en base.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function createRefreshToken(userId) {
  const token = crypto.randomBytes(48).toString('base64url');
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + config.REFRESH_TOKEN_EXPIRES_DAYS * DAY_MS),
      idUser: userId,
    },
  });
  return token;
}

async function issueTokens(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: await createRefreshToken(user.id),
    tokenType: 'Bearer',
    expiresIn: config.JWT_ACCESS_EXPIRES_IN,
  };
}

// Vérifie un access token : signature, algorithme imposé (pas de "alg: none") et expiration.
// Lève TokenExpiredError ou JsonWebTokenError, traduites en 401 par le middleware authenticate.
function verifyAccessToken(token) {
  return jwt.verify(token, config.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  hashToken,
  createRefreshToken,
  issueTokens,
};
