const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

function toJson(question) {
  return {
    question_id: question.question_id,
    question_set_id: question.question_set_id,
    question_text: question.question_text,
    choice_a: question.choice_a,
    choice_b: question.choice_b,
    choice_c: question.choice_c,
    choice_d: question.choice_d,
    correct_index: question.correct_index,
  };
}

async function list(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questions = await questionService.list(id, req.user);
  res.status(200).json({ data: questions.map(toJson) });
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const { id } = matchedData(req, { locations: ['params'] });
  const question = await questionService.create(id, data, req.user);
  res.status(201).json(toJson(question));
}

async function update(req, res) {
  const params = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(params.id, params.questionId, data, req.user);
  res.status(200).json(toJson(question));
}

async function remove(req, res) {
  const params = matchedData(req, { locations: ['params'] });
  await questionService.remove(params.id, params.questionId, req.user);
  res.status(204).end();
}

module.exports = { list, create, update, remove };
