const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

test('register creates a PLAYER', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: '2099-8801',
    full_name: 'Jest Player',
    email: 'jest.player@cs313.test',
    password: 'JestPass123',
  });
  expect(res.status).toBe(201);
  expect(res.body.user.role).toBe('PLAYER');
  expect(res.body.user.password_hash).toBeUndefined();
});

test('weak password returns 400', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: '2099-8802',
    full_name: 'Weak Password',
    email: 'weak.pass@cs313.test',
    password: 'abc',
  });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('unknown login and wrong password have identical status and code', async () => {
  const wrong = await request(app).post('/api/v1/auth/login').send({
    school_id: '2099-0001',
    password: 'WrongPass123',
  });
  const unknown = await request(app).post('/api/v1/auth/login').send({
    school_id: '2099-8999',
    password: 'WrongPass123',
  });
  expect(wrong.status).toBe(401);
  expect(unknown.status).toBe(401);
  expect(wrong.body.error.code).toBe(unknown.body.error.code);
  expect(wrong.body.error.message).toBe(unknown.body.error.message);
});

test('auth me rejects missing and changed tokens', async () => {
  expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
  expect((await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer changed.token')).status).toBe(401);
});
