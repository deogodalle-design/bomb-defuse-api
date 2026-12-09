const { Router } = require('express');
const controller = require('../controllers/question-set.controller');
const rules = require('../validators/question-set.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');
const { pageRules, sortRules } = require('../validators/list.validator');
const { query } = require('express-validator');
const questionController = require('../controllers/question.controller');
const questionRules = require('../validators/question.validator');

const router = Router();

router.use(requireUser('HOST'));
router.get('/', [
  ...pageRules,
  ...sortRules(['question_set_id', 'title', 'description']),
  query('q').optional().isString().bail().trim().isLength({ min: 1, max: 100 }),
], validate, controller.list);
router.post('/', rules.createRules, validate, controller.create);
router.get('/:id', [rules.idParam, query('include').optional().isIn(['questions'])], validate, controller.get);
router.patch('/:id', rules.updateRules, validate, controller.update);
router.delete('/:id', rules.idParam, validate, controller.remove);
router.put('/:id/cover', rules.idParam, validate, uploadCover, controller.uploadCover);
router.get('/:id/questions', rules.idParam, validate, questionController.list);
router.post('/:id/questions', [...questionRules.createRules], validate, questionController.create);
router.patch('/:id/questions/:questionId', [...questionRules.questionParamRules, ...questionRules.updateRules], validate, questionController.update);
router.delete('/:id/questions/:questionId', questionRules.questionParamRules, validate, questionController.remove);

module.exports = router;
