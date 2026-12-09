const authService = require('../services/auth.service');
const { matchedData } = require('express-validator');

async function register(req, res) {
  const data = matchedData(req);
  const user = await authService.register(data);
  res.status(201).json({ user });
}

async function login(req, res) {
  const data = matchedData(req);
  const result = await authService.login(data.school_id, data.password);
  res.status(200).json(result);
}

function me(req, res) {
  res.status(200).json({ user: authService.toJson(req.account) });
}

module.exports = { register, login, me };
