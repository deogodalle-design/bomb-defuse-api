const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('question-set list uses the pagination envelope', async () => {
  const res = await request(app).get('/api/v1/question-sets?page=1&limit=10').set('Authorization', await bearer('2099-0001'));
  expect(res.status).toBe(200);
  expect(res.body.meta).toEqual(expect.objectContaining({ page: 1, limit: 10 }));
  expect(Array.isArray(res.body.data)).toBe(true);
});

test('bad sort is rejected', async () => {
  const res = await request(app).get('/api/v1/question-sets?sort=password_hash').set('Authorization', await bearer('2099-0001'));
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('owner can read nested questions', async () => {
  const res = await request(app).get('/api/v1/question-sets/1?include=questions').set('Authorization', await bearer('2099-0001'));
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.questions)).toBe(true);
});

test('player cannot create a question set', async () => {
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', await bearer('2099-1001')).send({
    title: 'Player set',
  });
  expect(res.status).toBe(403);
  expect(res.body.error.code).toBe('FORBIDDEN');
});
