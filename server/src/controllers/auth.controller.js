const authService = require('../services/auth.service');

// req.body est déjà validé et normalisé par le middleware validateBody.

async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.status(200).json(result);
}

module.exports = { register, login };
