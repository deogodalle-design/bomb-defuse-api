const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const rules = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const userRepository = require('../repositories/user.repository');
const authService = require('../services/auth.service');
const { conflict } = require('../errors/app-error');

const router = Router();

router.use(requireUser('ADMIN'));

router.get('/', async (req, res) => {
  const users = await userRepository.findAll();
  res.status(200).json({ users: users.map(authService.toJson) });
});

router.patch('/:id/role', rules.roleRules, validate, async (req, res) => {
  const userId = Number(req.params.id);
  if (req.user.user_id === userId) {
    throw conflict('SELF_ROLE_CHANGE', 'An admin cannot change their own role.');
  }

  const user = await userRepository.findById(userId);
  if (!user) {
    throw require('../errors/app-error').notFound('USER_NOT_FOUND', 'User not found.');
  }

  await userRepository.update(user, { role: req.body.role });
  res.status(200).json({ user: authService.toJson(user) });
});

module.exports = router;
