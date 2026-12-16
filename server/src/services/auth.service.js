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

module.exports = { register, login, BCRYPT_COST };
