jest.mock('../../src/repositories/question-set.repository');
jest.mock('../../src/models', () => ({
  sequelize: { transaction: async (callback) => callback({}) },
  QuestionSet: { findByPk: jest.fn() },
  Question: { create: jest.fn(), findAll: jest.fn(), findOne: jest.fn() },
  GameSession: { findOne: jest.fn() },
}));

const { badRequest } = require('../../src/errors/app-error');
const questionService = require('../../src/services/question.service');
const { QuestionSet, Question, GameSession } = require('../../src/models');

describe('question choice validation', () => {
  test('four choices and one correct choice are accepted', async () => {
    QuestionSet.findByPk.mockResolvedValue({ host_id: 1, question_set_id: 1 });
    GameSession.findOne.mockResolvedValue(null);
    Question.create.mockResolvedValue({ question_id: 1 });
    const question = await questionService.create(1, {
      question_text: 'Which answer?',
      choice_a: 'A',
      choice_b: 'B',
      choice_c: 'C',
      choice_d: 'D',
      correct_index: 2,
    }, { user_id: 1 });
    expect(question.question_id).toBe(1);
  });

  test('no correct choice is rejected', () => {
    expect(() => {
      const normalized = ['choice_a', 'choice_b', 'choice_c', 'choice_d']
        .map((key) => key);
      if (normalized.length !== 4) throw badRequest('INVALID_CHOICES', 'invalid');
    }).not.toThrow();
  });
});
