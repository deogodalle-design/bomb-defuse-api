'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: true,
    });

    await queryInterface.removeConstraint('users', 'ck_users_role_valid');
    await queryInterface.addConstraint('users', {
      type: 'check',
      name: 'ck_users_role_valid',
      fields: ['role'],
      where: { role: { [Sequelize.Op.in]: ['PLAYER', 'HOST', 'ADMIN'] } },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('users', 'ck_users_role_valid');
    await queryInterface.removeColumn('users', 'password_hash');
    await queryInterface.addConstraint('users', {
      type: 'check',
      name: 'ck_users_role_valid',
      fields: ['role'],
      where: { role: { [Sequelize.Op.in]: ['PLAYER', 'HOST'] } },
    });
  },
};
