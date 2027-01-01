import { describe, expect, test } from "vitest";
import { score, totals, type Category } from "./yatzy";

describe("score", () => {
  test.each<[Category, number[], number]>([
    ["ones", [1, 1, 3, 4, 1], 3],
    ["sixes", [6, 6, 1, 2, 3], 12],
    ["fours", [1, 2, 3, 5, 6], 0],
    ["onePair", [3, 3, 5, 5, 1], 10],
    ["onePair", [1, 2, 3, 4, 6], 0],
    ["twoPairs", [3, 3, 5, 5, 1], 16],
    ["twoPairs", [3, 3, 5, 5, 5], 16],
    ["twoPairs", [4, 4, 4, 4, 1], 0],
    ["threeOfAKind", [2, 2, 2, 5, 6], 6],
    ["fourOfAKind", [5, 5, 5, 5, 5], 20],
    ["fourOfAKind", [5, 5, 5, 1, 2], 0],
    ["smallStraight", [5, 3, 1, 4, 2], 15],
    ["smallStraight", [2, 3, 4, 5, 6], 0],
    ["largeStraight", [2, 3, 4, 5, 6], 20],
    ["fullHouse", [2, 2, 3, 3, 3], 13],
    ["fullHouse", [3, 3, 3, 3, 3], 0],
    ["fullHouse", [2, 2, 3, 3, 4], 0],
    ["chance", [1, 2, 4, 6, 6], 19],
    ["yatzy", [1, 1, 1, 1, 1], 50],
    ["yatzy", [1, 1, 1, 1, 2], 0],
  ])("%s with %j gives %i", (category, dice, expected) => {
    expect(score(category, dice)).toBe(expected);
  });
});

describe("totals", () => {
  test("gives the bonus at exactly 63", () => {
    const scores = {
      ones: 3,
      twos: 6,
      threes: 9,
      fours: 12,
      fives: 15,
      sixes: 18,
      chance: 20,
    };
    expect(totals(scores)).toEqual({ upper: 63, bonus: 50, total: 133 });
  });

  test("gives the bonus at above 63", () => {
    const scores = {
      ones: 4,
      twos: 6,
      threes: 9,
      fours: 12,
      fives: 15,
      sixes: 18,
      chance: 20,
    };
    expect(totals(scores)).toEqual({ upper: 64, bonus: 50, total: 134 });
  });

  test("gives no bonus at 62", () => {
    const scores = {
      ones: 2,
      twos: 6,
      threes: 9,
      fours: 12,
      fives: 15,
      sixes: 18,
    };
    expect(totals(scores)).toEqual({ upper: 62, bonus: 0, total: 62 });
  });

  test("lower section points don't count towards the bonus", () => {
    expect(totals({ sixes: 30, yatzy: 50 })).toEqual({
      upper: 30,
      bonus: 0,
      total: 80,
    });
  });

  test("an empty scorecard is zero", () => {
    expect(totals({})).toEqual({ upper: 0, bonus: 0, total: 0 });
  });
});
