/*
  Placeholder file for testing, before playing with registered users
*/

import { useState } from "react";
import { Button } from "@/components/buttons";
import { Input } from "@/components/input";
import { MAX_PLAYERS } from "@/lib/game";

type PlayerSetupProps = { onStart: (names: string[]) => void };

export function PlayerSetup({ onStart }: PlayerSetupProps) {
  const [names, setNames] = useState([""]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onStart(names.map((name, i) => name.trim() || `Player ${i + 1}`));
      }}
      className='mx-auto flex w-full max-w-md flex-col gap-4'
    >
      <div>
        <h1 className='text-2xl font-bold'>New game</h1>
        <p className='text-muted'>
          Play alone, or take turns on the same device.
        </p>
      </div>
      {names.map((name, i) => (
        <Input
          key={i}
          label={`Player ${i + 1}`}
          placeholder='Name'
          maxLength={20}
          autoComplete='off'
          value={name}
          onChange={(event) =>
            setNames(names.map((n, j) => (j === i ? event.target.value : n)))
          }
        />
      ))}
      <div className='flex gap-4'>
        {names.length < MAX_PLAYERS && (
          <button
            type='button'
            onClick={() => setNames([...names, ""])}
            className='cursor-pointer underline'
          >
            Add player
          </button>
        )}
        {names.length > 1 && (
          <button
            type='button'
            onClick={() => setNames(names.slice(0, -1))}
            className='cursor-pointer text-muted underline'
          >
            Remove last
          </button>
        )}
      </div>
      <Button>Start game</Button>
    </form>
  );
}
