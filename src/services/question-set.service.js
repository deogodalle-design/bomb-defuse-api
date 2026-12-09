const questionSetRepository = require('../repositories/question-set.repository');
const { forbidden, notFound } = require('../errors/app-error');
const { GameSession } = require('../models');

async function findOrFail(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  }
  return questionSet;
}

async function list(user, options) {
  return questionSetRepository.findAllByHost(user.user_id, options);
}

async function get(id, user, includeQuestions) {
  const questionSet = await questionSetRepository.findById(id, includeQuestions);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${id}.`);
  if (questionSet.host_id !== user.user_id) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSet;
}

function create(data, user) {
  return questionSetRepository.create({ ...data, host_id: user.user_id });
}

async function update(id, changes, user) {
  const questionSet = await findOrFail(id);
  if (questionSet.host_id !== user.user_id) {
    throw forbidden('This question set belongs to another host.');
  }
  const inUse = await GameSession.findOne({ where: { question_set_id: id } });
  if (inUse) throw require('../errors/app-error').conflict('QUESTION_SET_IN_USE', 'This question set is already used by a game.');
  return questionSetRepository.update(questionSet, changes);
}

async function remove(id, user) {
  const questionSet = await findOrFail(id);
  if (questionSet.host_id !== user.user_id) {
    throw forbidden('This question set belongs to another host.');
  }
  const inUse = await GameSession.findOne({ where: { question_set_id: id } });
  if (inUse) throw require('../errors/app-error').conflict('QUESTION_SET_IN_USE', 'This question set is already used by a game.');
  await questionSetRepository.remove(questionSet);
}

async function uploadCover(id, user, filename) {
  const questionSet = await findOrFail(id);
  if (questionSet.host_id !== user.user_id) throw forbidden('This question set belongs to another host.');
  return questionSetRepository.update(questionSet, { cover_picture: filename });
}

module.exports = { list, get, create, update, remove, uploadCover };
