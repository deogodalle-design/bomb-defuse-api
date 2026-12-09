const { body, param } = require('express-validator');

const setId = param('id').isInt({ min: 1 }).toInt();
const questionId = param('questionId').isInt({ min: 1 }).toInt();

const questionText = body('question_text')
  .exists().withMessage('question_text is required').bail()
  .isString().bail()
  .trim()
  .isLength({ min: 1, max: 500 });

const choiceBodyRules = [
  body('choice_a').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('choice_b').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('choice_c').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('choice_d').optional().isString().trim().isLength({ min: 1, max: 255 }),
  body('correct_index').optional().isInt({ min: 0, max: 3 }).toInt(),
  body('choices')
    .optional()
    .isArray({ min: 4, max: 4 })
    .withMessage('choices must contain exactly four choices'),
];

const createRules = [setId, questionText, ...choiceBodyRules];
const updateRules = [
  questionText.optional(),
  ...choiceBodyRules,
  body().custom((value) => Object.keys(value || {}).some((key) =>
    ['question_text', 'choice_a', 'choice_b', 'choice_c', 'choice_d', 'correct_index', 'choices'].includes(key)
  )).withMessage('send at least one question field'),
];

const questionParamRules = [setId, questionId];

module.exports = { createRules, updateRules, questionParamRules };
