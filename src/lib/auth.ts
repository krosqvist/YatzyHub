import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function getUser() {
  await connection(); // run on each visit, not at build time
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ?? null;
}
