const { sequelize, QuestionSet, Question, GameSession } = require('../models');
const { badRequest, forbidden, notFound, conflict } = require('../errors/app-error');

async function ownedSet(setId, user) {
  const set = await QuestionSet.findByPk(setId);
  if (!set) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${setId}.`);
  if (set.host_id !== user.user_id) throw forbidden('This question set belongs to another host.');
  return set;
}

async function ensureEditable(setId) {
  const inUse = await GameSession.findOne({ where: { question_set_id: setId } });
  if (inUse) throw conflict('QUESTION_SET_IN_USE', 'This question set is already used by a game.');
}

function normalize(data) {
  let normalized = { ...data };
  if (Array.isArray(data.choices)) {
    if (data.choices.length !== 4) throw badRequest('INVALID_CHOICES', 'exactly four choices are required');
    const correct = data.choices.filter((choice) => choice.is_correct === true);
    if (correct.length !== 1) throw badRequest('INVALID_CHOICES', 'exactly one choice must be correct');
    const correctIndex = data.choices.findIndex((choice) => choice.is_correct === true);
    normalized.choice_a = data.choices[0].text;
    normalized.choice_b = data.choices[1].text;
    normalized.choice_c = data.choices[2].text;
    normalized.choice_d = data.choices[3].text;
    normalized.correct_index = correctIndex;
  }
  delete normalized.choices;
  if (
    ['choice_a', 'choice_b', 'choice_c', 'choice_d'].every((key) => normalized[key] !== undefined) &&
    normalized.correct_index === undefined
  ) {
    throw badRequest('INVALID_CHOICES', 'exactly one correct choice is required');
  }
  if (['choice_a', 'choice_b', 'choice_c', 'choice_d'].every((key) => normalized[key] !== undefined)) {
    if (normalized.correct_index === undefined) throw badRequest('INVALID_CHOICES', 'correct_index is required');
  }
  return normalized;
}

async function list(setId, user) {
  await ownedSet(setId, user);
  return Question.findAll({ where: { question_set_id: setId }, order: [['question_id', 'ASC']] });
}

async function create(setId, data, user) {
  await ownedSet(setId, user);
  await ensureEditable(setId);
  const normalized = normalize(data);
  if (!['choice_a', 'choice_b', 'choice_c', 'choice_d'].every((key) => normalized[key] !== undefined) ||
      normalized.correct_index === undefined) {
    throw badRequest('INVALID_CHOICES', 'Four choices and exactly one correct choice are required');
  }
  return sequelize.transaction(async (transaction) => {
    return Question.create({ ...normalized, question_set_id: setId }, { transaction });
  });
}

async function update(setId, questionId, data, user) {
  await ownedSet(setId, user);
  await ensureEditable(setId);
  const question = await Question.findOne({ where: { question_id: questionId, question_set_id: setId } });
  if (!question) throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);
  const normalized = normalize({ ...question.toJSON(), ...data });
  return sequelize.transaction(async (transaction) => question.update(normalized, { transaction }));
}

async function remove(setId, questionId, user) {
  await ownedSet(setId, user);
  await ensureEditable(setId);
  const question = await Question.findOne({ where: { question_id: questionId, question_set_id: setId } });
  if (!question) throw notFound('QUESTION_NOT_FOUND', `No question has the id ${questionId}.`);
  await sequelize.transaction(async (transaction) => question.destroy({ transaction }));
}

module.exports = { list, create, update, remove };
