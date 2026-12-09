const { Op } = require('sequelize');
const { QuestionSet, Question } = require('../models');
const { toOffset } = require('../utils/paginate');

async function findAllByHost(hostId, { page, limit, q, sort, order }) {
  const where = { host_id: hostId };
  if (q) where[Op.or] = [
    { title: { [Op.iLike]: `%${q}%` } },
    { description: { [Op.iLike]: `%${q}%` } },
  ];
  const { limit: take, offset } = toOffset({ page, limit });
  const result = await QuestionSet.findAndCountAll({
    where,
    order: [[sort, order]],
    limit: take,
    offset,
  });
  return { rows: result.rows, total: result.count };
}

function findById(id, includeQuestions = false) {
  return QuestionSet.findByPk(id, includeQuestions ? {
    include: [{ model: Question, as: 'questions' }],
  } : undefined);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAllByHost, findById, create, update, remove };
