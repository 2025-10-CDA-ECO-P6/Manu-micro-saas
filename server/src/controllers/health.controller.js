const healthService = require('../services/health.service');

// Les controllers traduisent HTTP ↔ service : pas de logique métier ni d'accès aux données ici.
function getHealth(req, res) {
  res.status(200).json(healthService.getHealth());
}

module.exports = { getHealth };
