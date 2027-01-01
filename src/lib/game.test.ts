import { describe, expect, test } from "vitest";
import { choose, isFinished, newGame, roll, toggleHold, winners } from "./game";
import { CATEGORIES } from "./yatzy";

const always = (value: number) => () => value;
const solo = () => newGame(["Player1"]);

describe("roll", () => {
  test("rolls five dice and uses up one roll", () => {
    const game = roll(solo(), always(4));
    expect(game.dice).toEqual([4, 4, 4, 4, 4]);
    expect(game.rollsLeft).toBe(2);
  });

  test("keeps held dice and rolls the rest", () => {
    let game = roll(solo(), always(6));
    game = toggleHold(toggleHold(game, 0), 3);
    game = roll(game, always(1));
    expect(game.dice).toEqual([6, 1, 1, 6, 1]);
  });

  test("does nothing after three rolls", () => {
    let game = solo();
    for (const value of [1, 2, 3]) game = roll(game, always(value));
    expect(roll(game, always(6))).toBe(game);
  });

  test("real dice are always between 1 and 6", () => {
    const dice = Array.from({ length: 200 }, () => roll(solo()).dice).flat();
    expect(new Set(dice)).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });
});

describe("toggleHold", () => {
  test("lets go of a held die", () => {
    const game = roll(solo(), always(5));
    expect(toggleHold(toggleHold(game, 2), 2)).toEqual(game);
  });

  test("does nothing before the first roll", () => {
    const game = solo();
    expect(toggleHold(game, 0)).toBe(game);
  });
});

describe("choose", () => {
  test("saves the score and starts a new turn", () => {
    const game = choose(toggleHold(roll(solo(), always(6)), 0), "yatzy");
    expect(game).toEqual({
      ...solo(),
      players: [{ name: "Player1", scores: { yatzy: 50 } }],
    });
  });

  test("allows a zero, and the category is then used", () => {
    const game = roll(choose(roll(solo(), always(1)), "sixes"), always(6));
    expect(game.players[0].scores).toEqual({ sixes: 0 });
    expect(choose(game, "sixes")).toBe(game);
  });

  test("does nothing before the first roll", () => {
    const game = solo();
    expect(choose(game, "chance")).toBe(game);
  });
});

describe("several players", () => {
  test("take turns, and the first player follows the last", () => {
    let game = newGame(["Player1", "Player2", "Player3"]);
    const order = [];
    for (const category of ["ones", "ones", "ones", "twos"] as const) {
      order.push(game.players[game.current].name);
      game = choose(roll(game), category);
    }
    expect(order).toEqual(["Player1", "Player2", "Player3", "Player1"]);
  });

  test("have their own scores", () => {
    let game = newGame(["Player1", "Player2"]);
    game = choose(roll(game, always(6)), "yatzy");
    game = choose(roll(game, always(2)), "chance");
    expect(game.players).toEqual([
      { name: "Player1", scores: { yatzy: 50 } },
      { name: "Player2", scores: { chance: 10 } },
    ]);
  });

  test("the highest total wins, and a tie has several winners", () => {
    const names = (game: ReturnType<typeof newGame>) =>
      winners(game).map(({ name }) => name);
    let game = choose(
      roll(newGame(["Player1", "Player2"]), always(3)),
      "chance",
    );
    expect(names(game)).toEqual(["Player1"]);
    game = choose(roll(game, always(3)), "chance");
    expect(names(game)).toEqual(["Player1", "Player2"]);
  });
});

test("the game ends when everyone has filled all 15 categories", () => {
  let game = newGame(["Player1", "Player2"]);
  for (const category of CATEGORIES) {
    for (let player = 0; player < 2; player++) {
      expect(isFinished(game)).toBe(false);
      game = choose(roll(game), category);
    }
  }
  expect(isFinished(game)).toBe(true);
  expect(roll(game)).toBe(game);
});
