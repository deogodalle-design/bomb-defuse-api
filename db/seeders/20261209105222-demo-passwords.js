'use strict';

const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash('BombPass123!', 10);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { password_hash: null }
    );
    await queryInterface.bulkUpdate(
      'users',
      { role: 'ADMIN' },
      { school_id: '2099-0002', password_hash: { [Op.ne]: null } }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate('users', { password_hash: null }, {});
  },
};
