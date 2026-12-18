import { z } from 'zod';

/**
 * Schémas des formulaires d'authentification.
 * Mêmes règles que l'API (server/src/validators/auth.schemas.js) pour prévenir l'utilisateur
 * avant l'envoi. L'API revalide tout : la validation côté app est un confort, pas une sécurité.
 * Après la migration TypeScript du serveur (KS-80), ces schémas pourront être partagés.
 */

const email = z
  .string()
  .trim()
  .min(1, { error: 'L’email est obligatoire' })
  .toLowerCase()
  .pipe(z.email({ error: 'Email invalide' }).max(255, { error: 'Email trop long' }));

const nomPropre = (libelle: string) =>
  z
    .string()
    .trim()
    .min(1, { error: `Le ${libelle} est obligatoire` })
    .max(50, { error: `Le ${libelle} ne doit pas dépasser 50 caractères` });

// bcrypt ne prend en compte que les 72 premiers octets (un « é » en occupe 2).
const utf8Length = (value: string) => new TextEncoder().encode(value).length;

/** Case à cocher obligatoire : le formulaire part de `false`, seul `true` est accepté. */
const caseObligatoire = (message: string) =>
  z.boolean().refine((checked) => checked, { error: message });

export const signInSchema = z.object({
  email,
  password: z.string().min(1, { error: 'Le mot de passe est obligatoire' }),
});

export const signUpSchema = z.object({
  prenom: nomPropre('prénom'),
  nom: nomPropre('nom'),
  email,
  password: z
    .string()
    .min(8, { error: 'Au moins 8 caractères' })
    .refine((value) => utf8Length(value) <= 72, { error: 'Mot de passe trop long' }),
  majeurConfirme: caseObligatoire('Tu dois confirmer avoir 18 ans ou plus'),
  cguAcceptees: caseObligatoire('Tu dois accepter les conditions d’utilisation'),
});

export const forgotPasswordSchema = z.object({ email });

/**
 * `z.input` : les valeurs tapées dans le formulaire. `z.output` : les valeurs après
 * transformation (email sans espaces, en minuscules), celles envoyées à l'API.
 */
export type SignInInput = z.input<typeof signInSchema>;
export type SignInValues = z.output<typeof signInSchema>;
export type SignUpInput = z.input<typeof signUpSchema>;
export type SignUpValues = z.output<typeof signUpSchema>;
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;
export type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>;
