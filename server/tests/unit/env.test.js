const { loadEnv } = require('../../src/config/env');

const validEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://kruse:kruse@localhost:5432/kruse',
  REDIS_URL: 'redis://localhost:6379',
  JWT_ACCESS_SECRET: 'x'.repeat(32),
};

describe('loadEnv', () => {
  it('applique les valeurs par défaut', () => {
    const config = loadEnv(validEnv);

    expect(config.HOST).toBe('0.0.0.0');
    expect(config.PORT).toBe(3000);
    expect(config.CORS_ORIGINS).toEqual(['http://localhost:8081']);
  });

  it('convertit PORT en nombre et découpe CORS_ORIGINS', () => {
    const config = loadEnv({
      ...validEnv,
      PORT: '4000',
      CORS_ORIGINS: 'http://a.test, http://b.test',
    });

    expect(config.PORT).toBe(4000);
    expect(config.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
  });

  it('refuse de démarrer si une variable obligatoire manque', () => {
    const { DATABASE_URL, ...withoutDb } = validEnv;

    expect(DATABASE_URL).toBeDefined();
    expect(() => loadEnv(withoutDb)).toThrow(/DATABASE_URL/);
  });

  it('refuse une URL invalide', () => {
    expect(() => loadEnv({ ...validEnv, REDIS_URL: 'pas-une-url' })).toThrow(/REDIS_URL/);
  });

  it('refuse un secret JWT trop court', () => {
    expect(() => loadEnv({ ...validEnv, JWT_ACCESS_SECRET: 'court' })).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('applique les durées par défaut des tokens et la limite de connexion', () => {
    const config = loadEnv(validEnv);

    expect(config.JWT_ACCESS_EXPIRES_IN).toBe('15m');
    expect(config.REFRESH_TOKEN_EXPIRES_DAYS).toBe(7);
    expect(config.LOGIN_RATE_LIMIT_MAX).toBe(5);
  });
});
