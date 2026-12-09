jest.mock('../../src/repositories/user.repository', () => ({
  findForLogin: jest.fn(),
}));
jest.mock('../../src/security/password', () => ({
  matches: jest.fn(),
  hash: jest.fn(),
}));

const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');
const authService = require('../../src/services/auth.service');

test('login failures use the same error code', async () => {
  userRepository.findForLogin
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      user_id: 2,
      school_id: '2099-1001',
      password_hash: '$2b$10$fake',
      role: 'PLAYER',
      full_name: 'Rina',
      email: 'rina@test.test',
    });
  password.matches
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(false);

  await expect(authService.login('2099-9999', 'Wrong123')).rejects.toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
  });
  await expect(authService.login('2099-1001', 'Wrong123')).rejects.toMatchObject({
    status: 401,
    code: 'INVALID_CREDENTIALS',
  });
});
