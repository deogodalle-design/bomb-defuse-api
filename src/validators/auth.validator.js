const { body, param } = require('express-validator');

const registerRules = [
  body('school_id')
    .exists().withMessage('school_id is required').bail()
    .isString().withMessage('school_id must be text').bail()
    .matches(/^[0-9]{4}-[0-9]{4}$/).withMessage('school_id must look like 2099-0001').bail()
    .trim(),
  body('full_name')
    .exists().withMessage('full_name is required').bail()
    .isString().withMessage('full_name must be text').bail()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('full_name must be 2 to 100 characters'),
  body('email')
    .exists().withMessage('email is required').bail()
    .isString().withMessage('email must be text').bail()
    .trim()
    .isEmail().withMessage('email must be valid').bail()
    .isLength({ max: 255 }).withMessage('email must be at most 255 characters'),
  body('password')
    .exists().withMessage('password is required').bail()
    .isString().withMessage('password must be text').bail()
    .isLength({ min: 8, max: 72 }).withMessage('password must be 8 to 72 characters').bail()
    .matches(/[A-Za-z]/).withMessage('password must contain a letter').bail()
    .matches(/[0-9]/).withMessage('password must contain a number'),
];

const loginRules = [
  body('school_id')
    .exists().withMessage('school_id is required').bail()
    .isString().withMessage('school_id must be text'),
  body('password')
    .exists().withMessage('password is required').bail()
    .isString().withMessage('password must be text'),
];

const roleRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive whole number').toInt(),
  body('role')
    .exists().withMessage('role is required').bail()
    .isString().withMessage('role must be text').bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST or ADMIN'),
];

module.exports = { registerRules, loginRules, roleRules };
