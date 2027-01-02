import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createGame } from "@/app/game/actions";
import { Button } from "@/components/buttons";
import { JoinForm } from "@/components/join-form";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default function LobbyPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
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
    <div className='mx-auto flex w-full max-w-md flex-col gap-8'>
      <div>
        <h1 className='text-2xl font-bold'>Lobby</h1>
        <p className='text-muted'>
          You are logged in as {profile?.username ?? user.email}
        </p>
      </div>
      <form action={createGame} className='flex flex-col'>
        <Button>Create game</Button>
      </form>
      <JoinForm />
    </div>
  );
}
