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

async function refresh(req, res) {
  const result = await authService.refresh(req.body);
  res.status(200).json(result);
}

async function logout(req, res) {
  await authService.logout(req.body);
  res.status(200).json({ message: 'Déconnecté' });
}

// req.user est renseigné par le middleware authenticate.
async function me(req, res) {
  const user = await authService.getProfile(req.user.id);
  res.status(200).json({ user });
}

module.exports = { register, login, refresh, logout, me };
