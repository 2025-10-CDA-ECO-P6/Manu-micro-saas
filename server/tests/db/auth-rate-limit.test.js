/**
 * KS-23 — Anti brute-force : 5 échecs de connexion par IP sur 15 minutes, puis 429.
 * Fichier séparé : la limite de production (5) est rétablie avant de charger l'application.
 */
process.env.LOGIN_RATE_LIMIT_MAX = '5';

const request = require('supertest');
const createApp = require('../../src/app');
const prisma = require('../../src/config/prisma');

afterAll(() => prisma.$disconnect());

describe('Rate limiting de POST /auth/login', () => {
  it('bloque la 6e tentative échouée avec un 429', async () => {
    const app = createApp();
    const attempt = () =>
      request(app)
        .post('/auth/login')
        .send({ email: 'inconnu@kruse.test', password: 'MauvaisMotDePasse' });

    for (let i = 0; i < 5; i += 1) {
      await attempt().expect(401);
    }

    const res = await attempt();
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('TOO_MANY_REQUESTS');
    expect(res.headers).toHaveProperty('ratelimit-policy');
  });
});
