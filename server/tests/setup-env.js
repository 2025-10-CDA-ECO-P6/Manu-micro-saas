// Variables d'environnement des tests : déterministes, indépendantes de server/.env.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://kruse:kruse@127.0.0.1:5432/kruse_test?schema=public';
process.env.DIRECT_URL = process.env.DATABASE_URL;
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.CORS_ORIGINS = 'http://localhost:8081';
