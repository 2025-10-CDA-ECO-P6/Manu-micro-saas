const express = require('express');
const config = require('./config');
const routes = require('./routes');
const requestLogger = require('./middlewares/requestLogger');
const { helmetMiddleware, corsMiddleware, globalRateLimit } = require('./middlewares/security');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

/**
 * Construit l'application Express sans la démarrer :
 * server.js l'écoute sur un port, les tests Supertest l'utilisent directement.
 */
function createApp() {
  const app = express();

  // Derrière le proxy de l'hébergeur (Render), pour que le rate limit voie la vraie IP du client.
  if (config.NODE_ENV === 'production') app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(requestLogger);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(globalRateLimit);
  app.use(express.json({ limit: '100kb' }));

  app.use(routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
