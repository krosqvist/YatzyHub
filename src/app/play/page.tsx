"use client";

import { useState } from "react";
import { Button } from "@/components/buttons";
import { Die } from "@/components/die";
import { PlayerSetup } from "@/components/player-setup";
import { Scorecard } from "@/components/scorecard";
import {
  choose,
  isFinished,
  newGame,
  roll,
  ROLLS_PER_TURN,
  toggleHold,
  winners,
  type Game,
} from "@/lib/game";
import { totals } from "@/lib/yatzy";

export default function PlayPage() {
  const [game, setGame] = useState<Game | null>(null);

  if (!game)
    return <PlayerSetup onStart={(names) => setGame(newGame(names))} />;

  return (
    <div className='grid items-start gap-6 md:grid-cols-[4fr_3fr] md:gap-10'>
      <div className='flex flex-col gap-6 md:sticky md:top-8'>
        {isFinished(game) ? (
          <>
            <h1 className='text-2xl font-bold'>{resultText(game)}</h1>
            <Button
              onClick={() =>
                setGame(newGame(game.players.map(({ name }) => name)))
              }
            >
              Play again
            </Button>
            <button
              type='button'
              onClick={() => setGame(null)}
              className='cursor-pointer text-muted underline'
            >
              Change players
            </button>
          </>
        ) : (
          <>
            <div>
              <h1 className='truncate text-2xl font-bold'>{turnText(game)}</h1>
              <p className='text-muted'>{hint(game.rollsLeft)}</p>
            </div>
            <div className='grid grid-cols-5 gap-2'>
              {game.held.map((held, i) => (
                <Die
                  key={i}
                  value={game.dice[i]}
                  held={held}
                  disabled={game.dice.length === 0 || game.rollsLeft === 0}
                  onClick={() => setGame(toggleHold(game, i))}
                />
              ))}
            </div>
            <Button
              disabled={game.rollsLeft === 0}
              onClick={() => setGame(roll(game))}
            >
              Roll ({game.rollsLeft} left)
            </Button>
          </>
        )}
      </div>
      <div className='md:order-first'>
        <Scorecard
          game={game}
          onChoose={(category) => setGame(choose(game, category))}
        />
      </div>
    </div>
  );
}

function turnText({ players, current }: Game) {
  return players.length === 1 ? "Your turn" : `${players[current].name}’s turn`;
}

function resultText(game: Game) {
  const best = winners(game);
  const points = totals(best[0].scores).total;
  if (game.players.length === 1) return `You scored ${points} points!`;
  if (best.length === 1) return `${best[0].name} wins with ${points} points!`;
  return `It’s a tie at ${points} points: ${best.map(({ name }) => name).join(", ")}`;
}

function hint(rollsLeft: number) {
  if (rollsLeft === ROLLS_PER_TURN) return "Roll the dice to start your turn.";
  if (rollsLeft === 0) return "Choose a category.";
  return "Hold dice, roll again, or choose.";
}
