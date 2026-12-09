const { body, param } = require('express-validator');

const idParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id must be a positive whole number')
  .toInt();

const title = () =>
  body('title')
    .exists()
    .withMessage('title is required')
    .bail()
    .isString()
    .withMessage('title must be text')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('title must be 1 to 100 characters long');

const description = () =>
  body('description')
    .optional()
    .custom((value) => value === null || typeof value === 'string')
    .withMessage('description must be text or null');

const createRules = [title(), description()];
const updateRules = [
  idParam,
  title().optional(),
  description(),
  body().custom((value) => {
    if (!Object.keys(value || {}).some((key) => ['title', 'description'].includes(key))) {
      throw new Error('send at least one of: title, description');
    }
    return true;
  }),
];

module.exports = { idParam, createRules, updateRules };
