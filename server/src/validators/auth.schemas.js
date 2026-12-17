const { z } = require('zod');

// Schémas de validation des routes d'authentification.
// Ils pourront être déplacés dans /shared pour être réutilisés par les formulaires mobiles.

const email = z
  .string({ error: 'L’email est obligatoire' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Email invalide' }).max(255, { error: 'Email trop long' }));

const nomPropre = (libelle) =>
  z
    .string({ error: `Le ${libelle} est obligatoire` })
    .trim()
    .min(1, { error: `Le ${libelle} est obligatoire` })
    .max(50, { error: `Le ${libelle} ne doit pas dépasser 50 caractères` });

const registerSchema = z.object({
  email,
  // bcrypt ne prend en compte que les 72 premiers octets : on refuse au-delà.
  password: z
    .string({ error: 'Le mot de passe est obligatoire' })
    .min(8, { error: 'Le mot de passe doit faire au moins 8 caractères' })
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
      error: 'Le mot de passe ne doit pas dépasser 72 octets',
    }),
  prenom: nomPropre('prénom'),
  nom: nomPropre('nom'),
  // Cases à cocher obligatoires : seule la date de confirmation est conservée (pas d'âge ni de date de naissance).
  majeurConfirme: z.literal(true, { error: 'Vous devez confirmer avoir 18 ans ou plus' }),
  cguAcceptees: z.literal(true, { error: 'Vous devez accepter les conditions d’utilisation' }),
});

const loginSchema = z.object({
  email,
  // Pas de règle de longueur à la connexion : on ne révèle rien de la politique de mot de passe.
  password: z.string({ error: 'Le mot de passe est obligatoire' }).min(1, {
    error: 'Le mot de passe est obligatoire',
  }),
});

// Refresh token opaque renvoyé par /auth/login ou /auth/register.
const refreshTokenField = z
  .string({ error: 'Le refresh token est obligatoire' })
  .min(1, { error: 'Le refresh token est obligatoire' })
  .max(200, { error: 'Refresh token invalide' });

const refreshSchema = z.object({ refreshToken: refreshTokenField });

// Déconnexion idempotente : le token est facultatif (déjà perdu côté app, par exemple).
const logoutSchema = z.object({ refreshToken: refreshTokenField.optional() });

module.exports = { registerSchema, loginSchema, refreshSchema, logoutSchema };
