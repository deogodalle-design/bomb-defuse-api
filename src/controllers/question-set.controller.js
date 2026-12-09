const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

function toJson(questionSet) {
  const json = {
    question_set_id: questionSet.question_set_id,
    host_id: questionSet.host_id,
    title: questionSet.title,
    description: questionSet.description,
    cover_picture: questionSet.cover_picture,
  };
  if (questionSet.questions) {
    json.questions = questionSet.questions.map((question) => ({
      question_id: question.question_id,
      question_text: question.question_text,
      choice_a: question.choice_a,
      choice_b: question.choice_b,
      choice_c: question.choice_c,
      choice_d: question.choice_d,
      correct_index: question.correct_index,
    }));
  }
  return json;
}

async function list(req, res) {
  const query = matchedData(req, { locations: ['query'] });
  const page = query.page || 1;
  const limit = query.limit || 10;
  const result = await questionSetService.list(req.user, {
    page,
    limit,
    q: query.q,
    sort: query.sort || 'question_set_id',
    order: (query.order || 'asc').toUpperCase(),
  });
  res.status(200).json(envelope(result.rows.map(toJson), result.total, { page, limit }));
}

async function get(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const query = matchedData(req, { locations: ['query'] });
  const questionSet = await questionSetService.get(id, req.user, query.include === 'questions');
  res.status(200).json(toJson(questionSet));
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(data, req.user);
  res.status(201).json(toJson(questionSet));
}

async function update(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const changes = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.update(id, changes, req.user);
  res.status(200).json(toJson(questionSet));
}

async function remove(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await questionSetService.remove(id, req.user);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const questionSet = await questionSetService.uploadCover(id, req.user, req.file.filename);
  res.status(200).json(toJson(questionSet));
}

module.exports = { list, get, create, update, remove, uploadCover };
