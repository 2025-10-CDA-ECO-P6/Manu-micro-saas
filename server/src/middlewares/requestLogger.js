const pinoHttp = require('pino-http');
const logger = require('../config/logger');

// Une ligne de log par requête, réduite au strict nécessaire (RGPD) :
// méthode, chemin SANS query string (qui pourrait contenir des coordonnées), statut, durée.
const requestLogger = pinoHttp({
  logger,
  serializers: {
    req: (req) => ({ method: req.method, path: req.url.split('?')[0] }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
  customLogLevel(req, res, err) {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  autoLogging: { ignore: (req) => req.url === '/health' },
});

module.exports = requestLogger;
