import { CATEGORIES, score, type Category, type Scores } from "./yatzy";

export const ROLLS_PER_TURN = 3;

export type Game = {
  dice: number[];
  held: boolean[];
  rollsLeft: number;
  scores: Scores;
};

const newTurn = (scores: Scores): Game => ({
  dice: [],
  held: [false, false, false, false, false],
  rollsLeft: ROLLS_PER_TURN,
  scores,
});

const rollDie = () => Math.floor(Math.random() * 6) + 1;

export const newGame = () => newTurn({});

export const isFinished = (game: Game) =>
  CATEGORIES.every((category) => category in game.scores);

export function roll(game: Game, die: () => number = rollDie): Game {
  if (game.rollsLeft === 0 || isFinished(game)) return game;
  return {
    ...game,
    dice: game.held.map((isHeld, i) => (isHeld ? game.dice[i] : die())),
    rollsLeft: game.rollsLeft - 1,
  };
}

export function toggleHold(game: Game, index: number): Game {
  if (game.dice.length === 0 || game.rollsLeft === 0) return game;
  return {
    ...game,
    held: game.held.map((isHeld, i) => (i === index ? !isHeld : isHeld)),
  };
}

export function choose(game: Game, category: Category): Game {
  if (game.dice.length === 0 || category in game.scores) return game;
  return newTurn({ ...game.scores, [category]: score(category, game.dice) });
}
