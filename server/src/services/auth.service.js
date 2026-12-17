const bcrypt = require('bcrypt');
const { Prisma } = require('@prisma/client');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const tokenService = require('./token.service');

const BCRYPT_COST = 12;
const INVALID_CREDENTIALS = 'Email ou mot de passe incorrect';

// Champs renvoyés au client : jamais le hash du mot de passe.
const publicUserSelect = {
  id: true,
  prenom: true,
  nom: true,
  email: true,
  role: true,
  avatar: true,
  styleRide: true,
  moto: true,
  createdAt: true,
};

const toPublicUser = (user) =>
  Object.fromEntries(Object.keys(publicUserSelect).map((key) => [key, user[key]]));

// Hash factice comparé quand l'email est inconnu : la réponse prend le même temps
// que pour un mauvais mot de passe (pas d'énumération des comptes par mesure du temps).
let dummyHashPromise;
const getDummyHash = () => (dummyHashPromise ??= bcrypt.hash('kruse-dummy-password', BCRYPT_COST));

async function register({ email, password, prenom, nom }) {
  const existing = await prisma.utilisateur.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw AppError.conflict('Un compte existe déjà avec cet email');

  const now = new Date();
  let user;
  try {
    user = await prisma.utilisateur.create({
      data: {
        email,
        prenom,
        nom,
        motDePasse: await bcrypt.hash(password, BCRYPT_COST),
        majeurConfirmeAt: now,
        cguAccepteesAt: now,
        derniereConnexionAt: now,
      },
      select: { ...publicUserSelect },
    });
  } catch (err) {
    // Deux inscriptions simultanées avec le même email : la contrainte unique tranche.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw AppError.conflict('Un compte existe déjà avec cet email');
    }
    throw err;
  }

  return { user, ...(await tokenService.issueTokens(user)) };
}

async function login({ email, password }) {
  const user = await prisma.utilisateur.findUnique({ where: { email } });

  const passwordOk = await bcrypt.compare(password, user?.motDePasse ?? (await getDummyHash()));
  if (!user || !passwordOk) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS);
  }

  // Vérifié après le mot de passe : un tiers ne peut pas savoir qu'un compte est suspendu.
  if (user.statut === 'SUSPENDU') {
    throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Ce compte est suspendu');
  }

  await prisma.utilisateur.update({
    where: { id: user.id },
    data: { derniereConnexionAt: new Date() },
  });

  return { user: toPublicUser(user), ...(await tokenService.issueTokens(user)) };
}

const invalidRefreshToken = () =>
  new AppError(401, 'INVALID_REFRESH_TOKEN', 'Session expirée, veuillez vous reconnecter');

/**
 * Rotation : le refresh token présenté est révoqué et remplacé par un nouveau.
 * Si un token déjà révoqué est rejoué, c'est le signe d'un vol (l'app légitime a déjà
 * reçu son remplaçant) : toutes les sessions du compte sont révoquées.
 */
async function refresh({ refreshToken }) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: tokenService.hashToken(refreshToken) },
    include: { utilisateur: true },
  });

  if (!stored) throw invalidRefreshToken();

  if (stored.revokedAt) {
    await revokeAllSessions(stored.idUser);
    throw invalidRefreshToken();
  }

  if (stored.expiresAt <= new Date()) throw invalidRefreshToken();

  const user = stored.utilisateur;
  if (user.statut === 'SUSPENDU') {
    await revokeAllSessions(user.id);
    throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Ce compte est suspendu');
  }

  // Révocation conditionnelle : si deux requêtes utilisent le même token en parallèle,
  // une seule obtient la rotation, l'autre reçoit 401.
  const { count } = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (count === 0) throw invalidRefreshToken();

  return { user: toPublicUser(user), ...(await tokenService.issueTokens(user)) };
}

// Idempotent : révoque le token s'il existe et est actif, ne révèle rien sinon.
async function logout({ refreshToken } = {}) {
  if (!refreshToken) return;
  await prisma.refreshToken.updateMany({
    where: { tokenHash: tokenService.hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

async function revokeAllSessions(userId) {
  await prisma.refreshToken.updateMany({
    where: { idUser: userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

async function getProfile(userId) {
  const user = await prisma.utilisateur.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
  if (!user) throw AppError.notFound('Utilisateur introuvable');
  return user;
}

module.exports = { register, login, refresh, logout, revokeAllSessions, getProfile, BCRYPT_COST };
