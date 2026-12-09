const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('host can create and start a game', async () => {
  const host = await bearer('2099-0001');
  const created = await request(app).post('/api/v1/sessions').set('Authorization', host).send({
    question_set_id: 1,
    time_limit: 20,
  });
  expect(created.status).toBe(201);
  const code = created.body.session.join_code;
  const started = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', host).send({ status: 'RUNNING' });
  expect(started.status).toBe(200);
  expect(started.body.session.status).toBe('RUNNING');
});

test('player can join and read the current question', async () => {
  const host = await bearer('2099-0001');
  const player = await bearer('2099-1001');
  const created = await request(app).post('/api/v1/sessions').set('Authorization', host).send({ question_set_id: 1 });
  const code = created.body.session.join_code;
  const joined = await request(app).post(`/api/v1/sessions/${code}/join`).set('Authorization', player).send({ nickname: 'JestRina' });
  expect(joined.status).toBe(201);
  await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', host).send({ status: 'RUNNING' });
  const question = await request(app).get(`/api/v1/sessions/${code}/question`).set('Authorization', player);
  expect(question.status).toBe(200);
  expect(question.body.is_correct).toBeUndefined();
  expect(question.body.choices).toHaveLength(4);
});

test('unseated player cannot answer', async () => {
  const host = await bearer('2099-0001');
  const outsider = await bearer('2099-1002');
  const created = await request(app).post('/api/v1/sessions').set('Authorization', host).send({ question_set_id: 1 });
  const code = created.body.session.join_code;
  await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', host).send({ status: 'RUNNING' });
  const question = await request(app).get(`/api/v1/sessions/${code}/question`).set('Authorization', outsider);
  const answer = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', outsider).send({
    question_id: question.body.question_id,
    choice_id: 1,
  });
  expect(answer.status).toBe(403);
  expect(answer.body.error.code).toBe('FORBIDDEN');
});
