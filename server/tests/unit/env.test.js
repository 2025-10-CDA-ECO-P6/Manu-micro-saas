const { loadEnv } = require('../../src/config/env');

const validEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://kruse:kruse@localhost:5432/kruse',
  REDIS_URL: 'redis://localhost:6379',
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
});
