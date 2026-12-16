/**
 * KS-23 — POST /auth/register et POST /auth/login, sur la base de test (kruse_test).
 * Chaque test crée ses propres comptes (emails uniques) : pas de dépendance entre tests.
 */
const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const createApp = require('../../src/app');
const prisma = require('../../src/config/prisma');
const { hashToken } = require('../../src/services/token.service');

const app = createApp();

let seq = 0;
const uniqueEmail = (prefix = 'rider') => `${prefix}-${Date.now()}-${++seq}@kruse.test`;

const validRegistration = (overrides = {}) => ({
  email: uniqueEmail(),
  password: 'MotDePasse123',
  prenom: 'Thomas',
  nom: 'Martin',
  majeurConfirme: true,
  cguAcceptees: true,
  ...overrides,
});

const register = (body) => request(app).post('/auth/register').send(body);
const login = (body) => request(app).post('/auth/login').send(body);

afterAll(() => prisma.$disconnect());

describe('POST /auth/register', () => {
  it('crée le compte et renvoie le profil public avec les tokens (201)', async () => {
    const body = validRegistration();
    const res = await register(body);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      email: body.email,
      prenom: 'Thomas',
      nom: 'Martin',
      role: 'RIDER',
    });
    expect(res.body.user).not.toHaveProperty('motDePasse');
    expect(res.body).toMatchObject({ tokenType: 'Bearer', expiresIn: '15m' });
    expect(typeof res.body.accessToken).toBe('string');
    expect(typeof res.body.refreshToken).toBe('string');
  });

  it('hashe le mot de passe avec bcrypt coût 12 et trace majorité et CGU', async () => {
    const body = validRegistration();
    await register(body).expect(201);

    const user = await prisma.utilisateur.findUnique({ where: { email: body.email } });
    expect(user.motDePasse).not.toBe(body.password);
    expect(bcrypt.getRounds(user.motDePasse)).toBe(12);
    await expect(bcrypt.compare(body.password, user.motDePasse)).resolves.toBe(true);
    expect(user.majeurConfirmeAt).toBeInstanceOf(Date);
    expect(user.cguAccepteesAt).toBeInstanceOf(Date);
  });

  it('normalise l’email (espaces et majuscules)', async () => {
    const email = uniqueEmail('casse');
    const res = await register(validRegistration({ email: `  ${email.toUpperCase()} ` }));

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(email);
  });

  it('ignore les champs non prévus (pas d’élévation de rôle)', async () => {
    const res = await register(validRegistration({ role: 'ADMIN', statut: 'ACTIF' }));

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('RIDER');
  });

  it('renvoie 409 si l’email existe déjà, quelle que soit la casse', async () => {
    const body = validRegistration();
    await register(body).expect(201);

    const res = await register({ ...body, email: body.email.toUpperCase() });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('renvoie 400 avec le détail de chaque champ invalide', async () => {
    const res = await register({
      email: 'pas-un-email',
      password: 'court',
      prenom: '',
      majeurConfirme: false,
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(
      expect.arrayContaining([
        'email',
        'password',
        'prenom',
        'nom',
        'majeurConfirme',
        'cguAcceptees',
      ]),
    );
  });

  it('refuse l’inscription sans confirmation de majorité', async () => {
    const res = await register(validRegistration({ majeurConfirme: false }));

    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { field: 'majeurConfirme', message: 'Vous devez confirmer avoir 18 ans ou plus' },
    ]);
  });

  it('refuse un mot de passe de plus de 72 octets (limite bcrypt)', async () => {
    const res = await register(validRegistration({ password: 'a'.repeat(73) }));

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('password');
  });
});

describe('POST /auth/login', () => {
  const createAccount = async (overrides = {}) => {
    const body = validRegistration(overrides);
    await register(body).expect(201);
    return body;
  };

  it('connecte le rider et renvoie un access token JWT de 15 min (id, rôle)', async () => {
    const { email, password } = await createAccount();
    const res = await login({ email, password });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
    expect(res.body.user).not.toHaveProperty('motDePasse');

    const payload = jwt.verify(res.body.accessToken, process.env.JWT_ACCESS_SECRET);
    expect(payload.sub).toBe(res.body.user.id);
    expect(payload.role).toBe('RIDER');
    expect(payload.exp - payload.iat).toBe(15 * 60);
  });

  it('stocke le refresh token haché (SHA-256), jamais en clair, valable 7 jours', async () => {
    const { email, password } = await createAccount();
    const res = await login({ email, password }).expect(200);
    const { refreshToken } = res.body;

    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
    });
    expect(stored).not.toBeNull();
    expect(stored.tokenHash).not.toBe(refreshToken);
    expect(stored.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(stored.revokedAt).toBeNull();

    const days = (stored.expiresAt - stored.createdAt) / 86_400_000;
    expect(days).toBeCloseTo(7, 1);

    const clear = await prisma.refreshToken.findFirst({ where: { tokenHash: refreshToken } });
    expect(clear).toBeNull();
  });

  it('met à jour derniere_connexion_at', async () => {
    const { email, password } = await createAccount();
    await prisma.utilisateur.update({
      where: { email },
      data: { derniereConnexionAt: new Date('2025-01-01') },
    });

    await login({ email, password }).expect(200);

    const user = await prisma.utilisateur.findUnique({ where: { email } });
    expect(Date.now() - user.derniereConnexionAt.getTime()).toBeLessThan(10_000);
  });

  it('accepte l’email avec une casse différente', async () => {
    const { email, password } = await createAccount();
    await login({ email: email.toUpperCase(), password }).expect(200);
  });

  it('renvoie le même 401 pour un email inconnu et un mauvais mot de passe', async () => {
    const { email } = await createAccount();

    const wrongPassword = await login({ email, password: 'MauvaisMotDePasse' });
    const unknownEmail = await login({ email: uniqueEmail('inconnu'), password: 'MotDePasse123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('renvoie 403 si le compte est suspendu (et seulement avec le bon mot de passe)', async () => {
    const { email, password } = await createAccount();
    await prisma.utilisateur.update({ where: { email }, data: { statut: 'SUSPENDU' } });

    const res = await login({ email, password });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');

    await login({ email, password: 'MauvaisMotDePasse' }).expect(401);
  });

  it('renvoie 400 si un champ manque', async () => {
    const res = await login({ email: 'thomas@kruse.test' });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('password');
  });
});
