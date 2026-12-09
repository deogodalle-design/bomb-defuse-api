'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint('answers', {
      type: 'unique',
      name: 'uq_player_question_answer',
      fields: ['player_id', 'question_id'],
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('answers', 'uq_player_question_answer');
  },
};
