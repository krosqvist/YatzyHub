// A game for one or more players who share the same dice and take turns.
// Every function returns a new game and never changes the old one.
// Moves that aren't allowed return the same game, so nothing happens.

import { CATEGORIES, score, totals, type Category, type Scores } from "./yatzy";

export const ROLLS_PER_TURN = 3;
export const MAX_PLAYERS = 5;

export type Player = { name: string; scores: Scores };

export type Game = {
  players: Player[];
  current: number;
  dice: number[];
  held: boolean[];
  rollsLeft: number;
};

const newTurn = (players: Player[], current: number): Game => ({
  players,
  current,
  dice: [],
  held: [false, false, false, false, false],
  rollsLeft: ROLLS_PER_TURN,
});

const rollDie = () => Math.floor(Math.random() * 6) + 1;

export const newGame = (names: string[]) =>
  newTurn(
    names.map((name) => ({ name, scores: {} })),
    0,
  );

export const isFinished = (game: Game) =>
  game.players.every(({ scores }) =>
    CATEGORIES.every((category) => category in scores),
  );

export function winners(game: Game): Player[] {
  const best = Math.max(
    ...game.players.map(({ scores }) => totals(scores).total),
  );
  return game.players.filter(({ scores }) => totals(scores).total === best);
}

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
  const { players, current, dice } = game;
  if (dice.length === 0 || category in players[current].scores) return game;

  const points = score(category, dice);
  const updated = players.map((player, i) =>
    i === current
      ? { ...player, scores: { ...player.scores, [category]: points } }
      : player,
  );
  return newTurn(updated, (current + 1) % players.length);
}
