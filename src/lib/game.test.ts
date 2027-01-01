import { describe, expect, test } from "vitest";
import { choose, isFinished, newGame, roll, toggleHold } from "./game";
import { CATEGORIES } from "./yatzy";

const always = (value: number) => () => value;

describe("roll", () => {
  test("rolls five dice and uses up one roll", () => {
    const game = roll(newGame(), always(4));
    expect(game.dice).toEqual([4, 4, 4, 4, 4]);
    expect(game.rollsLeft).toBe(2);
  });

  test("keeps held dice and rolls the rest", () => {
    let game = roll(newGame(), always(6));
    game = toggleHold(toggleHold(game, 0), 3);
    game = roll(game, always(1));
    expect(game.dice).toEqual([6, 1, 1, 6, 1]);
  });

  test("does nothing after three rolls", () => {
    let game = newGame();
    for (const value of [1, 2, 3]) game = roll(game, always(value));
    expect(roll(game, always(6))).toBe(game);
  });

  test("real dice are always between 1 and 6", () => {
    const dice = Array.from({ length: 200 }, () => roll(newGame()).dice).flat();
    expect(new Set(dice)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });
});

describe("toggleHold", () => {
  test("lets go of a held die", () => {
    const game = roll(newGame(), always(5));
    expect(toggleHold(toggleHold(game, 2), 2)).toEqual(game);
  });

  test("does nothing before the first roll", () => {
    const game = newGame();
    expect(toggleHold(game, 0)).toBe(game);
  });
});

describe("choose", () => {
  test("saves the score and starts a new turn", () => {
    const rolled = toggleHold(roll(newGame(), always(6)), 0);
    expect(choose(rolled, "yatzy")).toEqual({
      ...newGame(),
      scores: { yatzy: 50 },
    });
  });

  test("allows a zero, and the category is then used", () => {
    const game = roll(choose(roll(newGame(), always(1)), "sixes"), always(6));
    expect(game.scores).toEqual({ sixes: 0 });
    expect(choose(game, "sixes")).toBe(game);
  });

  test("does nothing before the first roll", () => {
    const game = newGame();
    expect(choose(game, "chance")).toBe(game);
  });
});

test("the game ends after all 15 categories", () => {
  let game = newGame();
  for (const category of CATEGORIES) {
    expect(isFinished(game)).toBe(false);
    game = choose(roll(game), category);
  }
  expect(isFinished(game)).toBe(true);
  expect(roll(game)).toBe(game);
});
