const { pointsFor } = require('../../src/services/game.service');

describe('timed answer scoring', () => {
  test('a correct answer at zero elapsed time earns full points', () => {
    expect(pointsFor({ time_limit: 20 }, true, 0)).toBe(1000);
  });

  test('a correct answer halfway earns 750 points', () => {
    expect(pointsFor({ time_limit: 20 }, true, 10000)).toBe(750);
  });

  test('a correct answer at the limit earns 500 points', () => {
    expect(pointsFor({ time_limit: 20 }, true, 20000)).toBe(500);
  });

  test('a wrong answer earns zero', () => {
    expect(pointsFor({ time_limit: 20 }, false, 0)).toBe(0);
  });

  test('an answer beyond the limit earns zero', () => {
    expect(pointsFor({ time_limit: 20 }, true, 20001)).toBe(0);
  });
});
