"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions";
import { Button } from "@/components/buttons";
import { Input } from "@/components/input";

export default function SignUpPage() {
  const [state, action, pending] = useActionState(signup, {});

  return (
    <form
      action={action}
      className='mx-auto flex w-full max-w-md flex-col gap-4'
    >
      <h1 className='text-2xl font-bold'>Sign up</h1>
      <Input
        label='Email'
        name='email'
        type='email'
        autoComplete='email'
        defaultValue={state.email}
        required
      />
      <Input
        label='Username'
        name='username'
        autoComplete='username'
        defaultValue={state.username}
        minLength={3}
        maxLength={20}
        required
      />
      <Input
        label='Password'
        name='password'
        type='password'
        autoComplete='current-password'
        minLength={8}
        required
      />
      <Button disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </Button>
      <p aria-live='polite'>{state.message}</p>
    </form>
  );
}
