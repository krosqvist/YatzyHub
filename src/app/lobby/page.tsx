import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";

export default function LobbyPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Lobby />
    </Suspense>
  );
}

async function Lobby() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.sub)
    .maybeSingle();

  return (
    <div className='flex flex-col gap-4'>
      <h1 className='text-2xl font-bold'>Lobby</h1>
      <p>You are logged in as {profile?.username ?? user.email}</p>
    </div>
  );
}
