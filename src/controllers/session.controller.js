const { matchedData } = require('express-validator');
const gameService = require('../services/game.service');

function sessionJson(session) {
  return {
    session_id: session.session_id,
    host_id: session.host_id,
    question_set_id: session.question_set_id,
    join_code: session.join_code,
    code: session.join_code,
    status: session.status,
    time_limit: session.time_limit,
    current_position: session.current_position,
  };
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const session = await gameService.create(data, req.user);
  res.status(201).json({ session: sessionJson(session) });
}

async function join(req, res) {
  const params = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const player = await gameService.join(params.code, data.nickname, req.user);
  res.status(201).json({ player });
}

async function patch(req, res) {
  const params = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const session = await gameService.patch(params.code, data, req.user);
  res.status(200).json({ session: sessionJson(session) });
}

async function currentQuestion(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const result = await gameService.currentQuestion(code, req.user);
  res.status(200).json(result);
}

async function answer(req, res) {
  const params = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const result = await gameService.answer(params.code, data, req.user);
  res.status(201).json(result);
}

async function leaderboard(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const limit = Number(req.query.limit || 10);
  const result = await gameService.leaderboard(code, limit);
  res.status(200).json({ data: result });
}

module.exports = { create, join, patch, currentQuestion, answer, leaderboard };
