const { loadEnv } = require('./env');

// Validée une seule fois au chargement : toute variable manquante ou invalide arrête le démarrage.
const config = loadEnv();

module.exports = config;
