const createApp = require('./app');
const config = require('./config');
const logger = require('./config/logger');

const app = createApp();

// HOST=0.0.0.0 : l'API est joignable depuis l'iPhone via l'IP locale du Mac.
const server = app.listen(config.PORT, config.HOST, () => {
  logger.info(`API Kruse démarrée sur http://${config.HOST}:${config.PORT} (${config.NODE_ENV})`);
});

function shutdown(signal) {
  logger.info(`${signal} reçu, arrêt du serveur…`);
  server.close(() => process.exit(0));
  // Filet de sécurité si des connexions restent ouvertes.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
