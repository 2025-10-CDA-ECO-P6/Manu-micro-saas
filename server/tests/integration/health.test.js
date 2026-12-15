const request = require('supertest');
const createApp = require('../../src/app');

describe('GET /health', () => {
  const app = createApp();

  it('répond 200 avec le statut du service', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok' });
    expect(typeof res.body.uptime).toBe('number');
    expect(new Date(res.body.timestamp).toString()).not.toBe('Invalid Date');
  });

  it('pose les en-têtes de sécurité Helmet et masque X-Powered-By', async () => {
    const res = await request(app).get('/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('Gestion des erreurs', () => {
  const app = createApp();

  it('renvoie 404 au format JSON uniforme pour une route inconnue', async () => {
    const res = await request(app).get('/route-inexistante');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: 'NOT_FOUND', message: 'Route introuvable : GET /route-inexistante' },
    });
  });

  it('renvoie 400 INVALID_JSON pour un corps JSON mal formé', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{"mauvais json"');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('refuse une origine CORS non autorisée', async () => {
    const res = await request(app).get('/health').set('Origin', 'https://site-pirate.example');

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('accepte une origine CORS autorisée', async () => {
    const res = await request(app).get('/health').set('Origin', 'http://localhost:8081');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:8081');
  });
});
