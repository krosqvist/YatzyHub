"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";
import { Button } from "@/components/buttons";
import { Input } from "@/components/input";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form
      action={action}
      className='mx-auto flex w-full max-w-md flex-col gap-4'
    >
      <h1 className='text-2xl font-bold'>Log in</h1>
      <Input
        label='Email'
        name='email'
        type='email'
        autoComplete='email'
        defaultValue={state.email}
        required
      />
      <Input
        label='Password'
        name='password'
        type='password'
        autoComplete='current-password'
        required
      />
      <Button disabled={pending}>{pending ? "Logging in..." : "Log in"}</Button>
      <p aria-live='polite'>{state.message}</p>
    </form>
  );
}
