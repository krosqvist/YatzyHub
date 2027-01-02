import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { startGame } from "@/app/game/actions";
import { Button, CopyButton } from "@/components/buttons";
import { LiveUpdates } from "@/components/live-updates";
import { getUser } from "@/lib/auth";
import { MAX_PLAYERS } from "@/lib/game";
import { createClient } from "@/lib/supabase/server";

export default function GamePage({ params }: PageProps<"/game/[id]">) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Game params={params} />
    </Suspense>
  );
}

async function Game({ params }: Pick<PageProps<"/game/[id]">, "params">) {
  const user = await getUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const supabase = await createClient();
  const { data: game } = await supabase
    .from("games")
    .select("join_code, status")
    .eq("id", id)
    .maybeSingle();
  if (!game) notFound();

  const { data: players } = await supabase
    .from("game_players")
    .select("seat, user_id, profiles(username)")
    .eq("game_id", id)
    .order("seat")
    .overrideTypes<
      {
        seat: number;
        user_id: string | null;
        profiles: { username: string } | null;
      }[],
      { merge: false }
    >();
  if (!players) throw new Error("Could not load the players");

  if (game.status !== "waiting")
    return <h1 className='text-2xl font-bold'>The game has started!</h1>;

  const isCreator = players[0]?.user_id === user.sub;

  return (
    <div className='mx-auto flex w-full max-w-md flex-col gap-8'>
      <LiveUpdates gameId={id} />
      <div>
        <h1 className='text-2xl font-bold'>Waiting for players</h1>
        <p className='text-muted'>Send this code to your friends:</p>
      </div>
      <div className='flex items-center justify-between rounded-xl bg-surface p-4'>
        <span className='font-mono text-3xl tracking-widest'>
          {game.join_code}
        </span>
        <CopyButton text={game.join_code} />
      </div>
      <section className='flex flex-col gap-2'>
        <h2 className='text-lg font-bold'>
          Players ({players.length} of {MAX_PLAYERS})
        </h2>
        <ul className='divide-y divide-line rounded-xl bg-surface'>
          {players.map(({ seat, user_id, profiles }) => (
            <li key={seat} className='px-4 py-3'>
              {profiles?.username ?? "Deleted user"}
              {user_id === user.sub && " (you)"}
            </li>
          ))}
        </ul>
      </section>
      {isCreator ? (
        <form action={startGame.bind(null, id)} className='flex flex-col'>
          <Button disabled={players.length < 2}>Start game</Button>
        </form>
      ) : (
        <p className='text-muted'>
          Waiting for {players[0]?.profiles?.username ?? "the creator"} to start
          the game.
        </p>
      )}
    </div>
  );
}
