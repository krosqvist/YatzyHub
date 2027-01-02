"use client";

import { useActionState } from "react";
import { joinGame } from "@/app/game/actions";
import { Button } from "@/components/buttons";
import { Input } from "@/components/input";

export function JoinForm() {
  const [state, action, pending] = useActionState(joinGame, {});

  return (
    <form action={action} className='flex flex-col gap-4'>
      <Input
        label='Join code'
        name='code'
        autoComplete='off'
        autoCapitalize='characters'
        defaultValue={state.code}
        required
      />
      <Button disabled={pending}>{pending ? "Joining..." : "Join game"}</Button>
      <p aria-live='polite' className='text-danger'>
        {state.message}
      </p>
    </form>
  );
}
