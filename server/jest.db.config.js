/**
 * Tests qui ont besoin d'une vraie base PostgreSQL (docker compose up -d) : npm run test:db
 * Séparés de `npm test` pour que les tests unitaires restent rapides et sans dépendance.
 */
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/tests/setup-env.js'],
  globalSetup: '<rootDir>/tests/db/global-setup.js',
  testMatch: ['<rootDir>/tests/db/**/*.test.js'],
  maxWorkers: 1,
};
