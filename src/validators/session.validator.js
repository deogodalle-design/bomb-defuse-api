const { body, param } = require('express-validator');

const codeParam = param('code')
  .exists().withMessage('code is required').bail()
  .matches(/^[0-9]{6}$/).withMessage('code must be six digits');

const createRules = [
  body('question_set_id').exists().withMessage('question_set_id is required').bail().isInt({ min: 1 }).toInt(),
  body('time_limit').optional().isInt({ min: 1, max: 3600 }).toInt(),
];

const joinRules = [
  codeParam,
  body('nickname').exists().withMessage('nickname is required').bail().isString().bail().trim().isLength({ min: 1, max: 50 }),
];

const patchRules = [
  codeParam,
  body('status').optional().isIn(['WAITING', 'RUNNING', 'CLOSED']).withMessage('invalid status'),
  body('current_position').optional().isInt({ min: 1 }).toInt(),
];

const answerRules = [
  codeParam,
  body('question_id').exists().withMessage('question_id is required').bail().isInt({ min: 1 }).toInt(),
  body('choice_id').optional().isInt({ min: 0, max: 3 }).toInt(),
  body('choice_index').optional().isInt({ min: 0, max: 3 }).toInt(),
  body().custom((value) => value.choice_id !== undefined || value.choice_index !== undefined)
    .withMessage('choice_id or choice_index is required'),
];

module.exports = { codeParam, createRules, joinRules, patchRules, answerRules };
