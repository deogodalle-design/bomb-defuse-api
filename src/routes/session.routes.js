const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/session.validator');
const controller = require('../controllers/session.controller');

const router = Router();

router.post('/', requireUser('HOST', 'ADMIN'), rules.createRules, validate, controller.create);
router.post('/:code/join', requireUser('PLAYER'), rules.joinRules, validate, controller.join);
router.patch('/:code', requireUser('HOST', 'ADMIN'), rules.patchRules, validate, controller.patch);
router.get('/:code/question', requireUser(), rules.codeParam, validate, controller.currentQuestion);
router.post('/:code/answers', requireUser(), rules.answerRules, validate, controller.answer);
router.get('/:code/leaderboard', requireUser(), rules.codeParam, validate, controller.leaderboard);

module.exports = router;
