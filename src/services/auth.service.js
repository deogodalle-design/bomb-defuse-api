const password = require('../security/password');
const token = require('../security/token');
const userRepository = require('../repositories/user.repository');
const { unauthorized, conflict } = require('../errors/app-error');

function toJson(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

async function register(data) {
  if (await userRepository.findBySchoolId(data.school_id)) {
    throw conflict('SCHOOL_ID_TAKEN', 'That school ID is already registered.');
  }
  if (await userRepository.findByEmail(data.email)) {
    throw conflict('EMAIL_TAKEN', 'That email is already registered.');
  }

  const passwordHash = await password.hash(data.password);
  const user = await userRepository.create({
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    password_hash: passwordHash,
    role: 'PLAYER',
  });
  return toJson(user);
}

async function login(schoolId, plainPassword) {
  const user = await userRepository.findForLogin(schoolId);
  const matches = await password.matches(plainPassword, user ? user.password_hash : null);
  if (!matches) {
    throw unauthorized('The school ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  const jwt = token.issue(user);
  return {
    token: jwt,
    token_type: 'Bearer',
    expires_in: '1h',
    user: toJson(user),
  };
}

module.exports = { register, login, toJson };
