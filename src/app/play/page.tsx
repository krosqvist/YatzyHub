"use client";

import { useState } from "react";
import { Button } from "@/components/buttons";
import { Die } from "@/components/die";
import { Scorecard } from "@/components/scorecard";
import {
  choose,
  isFinished,
  newGame,
  roll,
  ROLLS_PER_TURN,
  toggleHold,
} from "@/lib/game";
import { totals } from "@/lib/yatzy";

export default function PlayPage() {
  const [game, setGame] = useState(newGame);

  return (
    <div className='grid items-start gap-6 md:grid-cols-2 md:gap-10'>
      <div className='flex flex-col gap-6 md:sticky md:top-8'>
        {isFinished(game) ? (
          <>
            <h1 className='text-2xl font-bold'>
              You scored {totals(game.scores).total} points!
            </h1>
            <Button onClick={() => setGame(newGame())}>Play again</Button>
          </>
        ) : (
          <>
            <div>
              <h1 className='text-2xl font-bold'>Yatzy</h1>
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

function hint(rollsLeft: number) {
  if (rollsLeft === ROLLS_PER_TURN) return "Roll the dice to start your turn.";
  if (rollsLeft === 0) return "Choose a category.";
  return "Hold dice, roll again, or choose a category.";
}
