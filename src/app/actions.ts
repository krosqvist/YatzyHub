"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { message?: string; email?: string };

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
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: String(form.get("password")),
  });

  if (error) return { message: error.message, email };
  if (!data.session)
    return { message: "Check your email to confirm your account." };
  redirect("/lobby");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
