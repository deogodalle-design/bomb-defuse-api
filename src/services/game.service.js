const crypto = require('crypto');
const { sequelize, Sequelize, GameSession, QuestionSet, Question, Player, Answer, User } = require('../models');
const { badRequest, conflict, forbidden, notFound } = require('../errors/app-error');

function pointsFor(question, isCorrect, elapsedMs) {
  const limitSeconds = question.time_limit || question.limit || 20;
  const limitMs = limitSeconds * 1000;
  if (!isCorrect || elapsedMs < 0 || elapsedMs > limitMs) return 0;
  const base = 1000;
  return Math.round(base * (1 - elapsedMs / (2 * limitMs)));
}

async function findSession(code) {
  const session = await GameSession.findOne({ where: { join_code: code } });
  if (!session) throw notFound('SESSION_NOT_FOUND', `No game has the code ${code}.`);
  return session;
}

async function create(data, user) {
  const set = await QuestionSet.findByPk(data.question_set_id);
  if (!set) throw notFound('QUESTION_SET_NOT_FOUND', `No question set has the id ${data.question_set_id}.`);
  if (set.host_id !== user.user_id) throw forbidden('This question set belongs to another host.');

  let joinCode;
  do {
    joinCode = crypto.randomInt(100000, 1000000).toString();
  } while (await GameSession.findOne({ where: { join_code: joinCode } }));

  return GameSession.create({
    host_id: user.user_id,
    question_set_id: set.question_set_id,
    join_code: joinCode,
    time_limit: data.time_limit || 20,
    status: 'WAITING',
    current_position: 0,
  });
}

async function join(code, nickname, user) {
  const session = await findSession(code);
  if (session.status !== 'WAITING') throw conflict('GAME_NOT_JOINABLE', 'This game is no longer accepting players.');
  const existing = await Player.findOne({ where: { session_id: session.session_id, user_id: user.user_id } });
  if (existing) throw conflict('ALREADY_SEATED', 'You already joined this game.');
  return Player.create({
    session_id: session.session_id,
    user_id: user.user_id,
    nickname,
    score: 0,
    defuse_progress: 0,
  });
}

async function patch(code, data, user) {
  const session = await findSession(code);
  if (session.host_id !== user.user_id) throw forbidden('Only the host may change this game.');
  const questions = await Question.findAll({
    where: { question_set_id: session.question_set_id },
    order: [['question_id', 'ASC']],
  });

  if (data.status === 'RUNNING') {
    if (questions.length === 0) throw conflict('NO_QUESTIONS', 'The question set has no questions.');
    session.status = 'RUNNING';
    session.current_position = 1;
    session.question_started_at = new Date();
    session.started_at = session.started_at || new Date();
  } else if (data.status === 'CLOSED') {
    session.status = 'CLOSED';
    session.ended_at = new Date();
  } else if (data.current_position !== undefined) {
    if (session.status !== 'RUNNING') throw conflict('GAME_NOT_RUNNING', 'The game is not running.');
    if (session.current_position >= questions.length) throw conflict('NO_MORE_QUESTIONS', 'There are no more questions.');
    if (data.current_position !== session.current_position + 1) {
      throw conflict('NOT_NEXT_QUESTION', 'You may advance only to the next question.');
    }
    session.current_position = data.current_position;
    session.question_started_at = new Date();
  }
  await session.save();
  return session;
}

async function currentQuestion(code) {
  const session = await findSession(code);
  if (session.status !== 'RUNNING') throw conflict('GAME_NOT_RUNNING', 'The game is not running.');
  const questions = await Question.findAll({
    where: { question_set_id: session.question_set_id },
    order: [['question_id', 'ASC']],
  });
  const question = questions[session.current_position - 1];
  if (!question) throw conflict('NO_MORE_QUESTIONS', 'There are no more questions.');
  return {
    question_id: question.question_id,
    question_text: question.question_text,
    choices: [
      { choice_id: 0, text: question.choice_a },
      { choice_id: 1, text: question.choice_b },
      { choice_id: 2, text: question.choice_c },
      { choice_id: 3, text: question.choice_d },
    ],
  };
}

async function answer(code, data, user) {
  const session = await findSession(code);
  if (session.status !== 'RUNNING') throw conflict('GAME_NOT_RUNNING', 'The game is not running.');
  const player = await Player.findOne({ where: { session_id: session.session_id, user_id: user.user_id } });
  if (!player) throw forbidden('You are not seated in this game.');

  const questions = await Question.findAll({
    where: { question_set_id: session.question_set_id },
    order: [['question_id', 'ASC']],
  });
  const question = questions[session.current_position - 1];
  if (!question) throw conflict('NO_MORE_QUESTIONS', 'There are no more questions.');
  if (data.question_id !== question.question_id) throw conflict('NOT_CURRENT_QUESTION', 'This is not the current question.');

  const choiceIndex = data.choice_id !== undefined ? data.choice_id : data.choice_index;
  if (choiceIndex < 0 || choiceIndex > 3) throw badRequest('INVALID_CHOICE', 'The choice is not in this question.');

  const existing = await Answer.findOne({ where: { player_id: player.player_id, question_id: question.question_id } });
  if (existing) throw conflict('ANSWER_ALREADY_SUBMITTED', 'One answer per player per question is allowed.');

  const elapsedMs = Date.now() - new Date(session.question_started_at || session.started_at).getTime();
  const isCorrect = choiceIndex === question.correct_index;
  const points = pointsFor({ time_limit: session.time_limit }, isCorrect, elapsedMs);

  return sequelize.transaction(async (transaction) => {
    const answer = await Answer.create({
      player_id: player.player_id,
      question_id: question.question_id,
      choice_index: choiceIndex,
      correct: isCorrect,
      points,
      answered_at: new Date(),
    }, { transaction });
    await player.increment({ score: points, defuse_progress: isCorrect ? 1 : 0 }, { transaction });
    await player.reload({ transaction });
    return { answer_id: answer.answer_id, correct: isCorrect, points, score: player.score };
  });
}

async function leaderboard(code, limit) {
  await findSession(code);
  const session = await GameSession.findOne({ where: { join_code: code } });
  const players = await Player.findAll({
    where: { session_id: session.session_id },
    order: [['score', 'DESC'], ['nickname', 'ASC']],
    limit: Math.max(1, Math.min(limit || 10, 50)),
  });
  let rank = 0;
  let previous = null;
  return players.map((player, index) => {
    if (player.score !== previous) rank = index + 1;
    previous = player.score;
    return { rank, nickname: player.nickname, score: player.score, defuse_progress: player.defuse_progress };
  });
}

module.exports = { pointsFor, create, join, patch, currentQuestion, answer, leaderboard };
