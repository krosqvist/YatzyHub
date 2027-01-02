"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { message?: string; email?: string; username?: string };

export async function login(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const email = String(form.get("email"));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: String(form.get("password")),
  });

  if (error) return { message: error.message, email };
  redirect("/lobby");
}

export async function signup(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const email = String(form.get("email"));
  const username = String(form.get("username")).trim();
  const fail = (message: string) => ({ message, email, username });

  if (!/^[A-Za-z0-9ÅÄÖåäö_]{3,20}$/.test(username)) {
    return fail(
      "Username can not contain special characters and length should be 3-20.",
    );
  }

  const supabase = await createClient();
  const { data: available, error: checkError } = await supabase.rpc(
    "username_available",
    {
      name: username,
    },
  );
  if (checkError) return fail("Something went wrong. Please try again.");
  if (!available) return fail("That username is taken.");

  const { error } = await supabase.auth.signUp({
    email,
    password: String(form.get("password")),
    options: { data: { username } },
  });

  if (error) return fail(error.message);
  redirect("/lobby");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
