/**
 * KS-24 — Cycle de vie de la session : refresh avec rotation, déconnexion,
 * middlewares authenticate et requireRole. Sur la base de test (kruse_test).
 */
const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../src/app');
const prisma = require('../../src/config/prisma');
const errorHandler = require('../../src/middlewares/errorHandler');
const { authenticate, requireRole } = require('../../src/middlewares/auth');
const { hashToken } = require('../../src/services/token.service');

const app = createApp();
const SECRET = process.env.JWT_ACCESS_SECRET;

let seq = 0;
const uniqueEmail = () => `session-${Date.now()}-${++seq}@kruse.test`;

// Crée un compte et renvoie { user, accessToken, refreshToken }.
async function signUp() {
  const res = await request(app)
    .post('/auth/register')
    .send({
      email: uniqueEmail(),
      password: 'MotDePasse123',
      prenom: 'Sophie',
      nom: 'Bernard',
      majeurConfirme: true,
      cguAcceptees: true,
    })
    .expect(201);
  return res.body;
}

const refresh = (refreshToken) => request(app).post('/auth/refresh').send({ refreshToken });
const me = (accessToken) =>
  request(app).get('/auth/me').set('Authorization', `Bearer ${accessToken}`);

afterAll(() => prisma.$disconnect());

describe('POST /auth/refresh', () => {
  it('émet une nouvelle paire de tokens et révoque l’ancien refresh token (rotation)', async () => {
    const session = await signUp();
    const res = await refresh(session.refreshToken);

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(session.user.id);
    expect(res.body.refreshToken).not.toBe(session.refreshToken);
    expect(jwt.verify(res.body.accessToken, SECRET).sub).toBe(session.user.id);

    const old = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(session.refreshToken) },
    });
    expect(old.revokedAt).not.toBeNull();

    // Le nouveau refresh token fonctionne à son tour.
    await refresh(res.body.refreshToken).expect(200);
  });

  it('renvoie 401 pour un token inconnu', async () => {
    const res = await refresh('token-qui-n-existe-pas');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
  });

  it('renvoie 401 pour un token expiré', async () => {
    const session = await signUp();
    await prisma.refreshToken.update({
      where: { tokenHash: hashToken(session.refreshToken) },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const res = await refresh(session.refreshToken);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
  });

  it('renvoie 401 pour un token révoqué et révoque toutes les sessions (vol présumé)', async () => {
    const session = await signUp();
    const rotated = await refresh(session.refreshToken).expect(200);

    // Rejeu de l'ancien token : refusé…
    await refresh(session.refreshToken).expect(401);

    // …et le token légitime issu de la rotation est révoqué lui aussi.
    const res = await refresh(rotated.body.refreshToken);
    expect(res.status).toBe(401);
    const active = await prisma.refreshToken.count({
      where: { idUser: session.user.id, revokedAt: null },
    });
    expect(active).toBe(0);
  });

  it('renvoie 403 et coupe les sessions si le compte est suspendu', async () => {
    const session = await signUp();
    await prisma.utilisateur.update({
      where: { id: session.user.id },
      data: { statut: 'SUSPENDU' },
    });

    const res = await refresh(session.refreshToken);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  it('renvoie 400 si le token manque', async () => {
    const res = await request(app).post('/auth/refresh').send({});

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('refreshToken');
  });
});

describe('POST /auth/logout', () => {
  it('révoque le refresh token : il ne permet plus de rafraîchir', async () => {
    const session = await signUp();

    await request(app)
      .post('/auth/logout')
      .send({ refreshToken: session.refreshToken })
      .expect(200);

    await refresh(session.refreshToken).expect(401);
  });

  it('est idempotent : 200 même avec un token inconnu, déjà révoqué ou absent', async () => {
    const session = await signUp();
    const logout = (body) => request(app).post('/auth/logout').send(body);

    await logout({ refreshToken: session.refreshToken }).expect(200);
    await logout({ refreshToken: session.refreshToken }).expect(200);
    await logout({ refreshToken: 'inconnu' }).expect(200);
    await logout({}).expect(200);
  });
});

describe('Middleware authenticate (GET /auth/me)', () => {
  it('renvoie le profil avec un access token valide', async () => {
    const session = await signUp();
    const res = await me(session.accessToken);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ id: session.user.id, email: session.user.email });
    expect(res.body.user).not.toHaveProperty('motDePasse');
  });

  it('renvoie 401 sans en-tête Authorization', async () => {
    const res = await request(app).get('/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('renvoie 401 avec un schéma autre que Bearer', async () => {
    const session = await signUp();
    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Basic ${session.accessToken}`);

    expect(res.status).toBe(401);
  });

  it('renvoie 401 TOKEN_EXPIRED avec un access token expiré', async () => {
    const session = await signUp();
    const expired = jwt.sign({ role: 'RIDER', exp: Math.floor(Date.now() / 1000) - 60 }, SECRET, {
      subject: session.user.id,
    });

    const res = await me(expired);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('renvoie 401 avec un token falsifié (autre secret ou alg none)', async () => {
    const session = await signUp();
    const otherSecret = jwt.sign({ role: 'ADMIN' }, 'un-autre-secret-suffisamment-long-0000', {
      subject: session.user.id,
    });
    const algNone = jwt.sign({ role: 'ADMIN' }, null, {
      subject: session.user.id,
      algorithm: 'none',
    });

    await me(otherSecret).expect(401);
    await me(algNone).expect(401);
    await me('pas.un.jwt').expect(401);
  });

  it('refuse immédiatement un compte suspendu, sans attendre l’expiration du token', async () => {
    const session = await signUp();
    await me(session.accessToken).expect(200);

    await prisma.utilisateur.update({
      where: { id: session.user.id },
      data: { statut: 'SUSPENDU' },
    });

    const res = await me(session.accessToken);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  it('renvoie 401 si le compte a été supprimé depuis l’émission du token', async () => {
    const session = await signUp();
    await prisma.utilisateur.delete({ where: { id: session.user.id } });

    await me(session.accessToken).expect(401);
  });
});

describe('Middleware requireRole', () => {
  // Mini-application avec une route réservée aux administrateurs.
  const adminApp = express();
  adminApp.get('/admin', authenticate, requireRole('ADMIN'), (req, res) =>
    res.json({ ok: true, user: req.user }),
  );
  adminApp.use(errorHandler);

  it('renvoie 403 si le rôle est insuffisant', async () => {
    const session = await signUp();
    const res = await request(adminApp)
      .get('/admin')
      .set('Authorization', `Bearer ${session.accessToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('laisse passer un administrateur et renseigne req.user (id, rôle)', async () => {
    const session = await signUp();
    await prisma.utilisateur.update({ where: { id: session.user.id }, data: { role: 'ADMIN' } });

    // Le rôle est relu en base : pas besoin d'un nouveau token après une promotion.
    const res = await request(adminApp)
      .get('/admin')
      .set('Authorization', `Bearer ${session.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: session.user.id, role: 'ADMIN' });
  });

  it('renvoie 401 sans token (authenticate passe avant requireRole)', async () => {
    await request(adminApp).get('/admin').expect(401);
  });
});
