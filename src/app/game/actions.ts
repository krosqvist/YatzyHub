"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { MAX_PLAYERS } from "@/lib/game";
import { newJoinCode, parseJoinCode } from "@/lib/join-code";
import { createAdminClient } from "@/lib/supabase/admin";

export type JoinState = { message?: string; code?: string };

async function requireUserId() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user.sub;
}

export async function createGame() {
  const userId = await requireUserId();
  const supabase = createAdminClient();

  const game = await supabase
    .from("games")
    .insert({ join_code: newJoinCode() })
    .select("id")
    .single();

  if (game.error)
    throw new Error(`Could not create the game: ${game.error.message}`);

  const { id } = game.data;
  const { error } = await supabase
    .from("game_players")
    .insert({ game_id: id, seat: 0, user_id: userId });
  if (error) {
    await supabase.from("games").delete().eq("id", id);
    throw new Error(`Could not create the game: ${error.message}`);
  }

  redirect(`/game/${id}`);
}

export async function joinGame(
  _prev: JoinState,
  form: FormData,
): Promise<JoinState> {
  const userId = await requireUserId();
  const typed = String(form.get("code"));
  const fail = (message: string) => ({ message, code: typed });

  const code = parseJoinCode(typed);
  if (!code) return fail("A join code has 6 letters or numbers.");

  const supabase = createAdminClient();
  const { data: game, error } = await supabase
    .from("games")
    .select("id, status")
    .eq("join_code", code)
    .maybeSingle();
  if (error) return fail("Something went wrong. Please try again.");
  if (!game) return fail("No game has that code.");

  for (let attempt = 0; attempt < MAX_PLAYERS; attempt++) {
    const { data: players, error: playersError } = await supabase
      .from("game_players")
      .select("user_id")
      .eq("game_id", game.id);
    if (playersError) return fail("Something went wrong. Please try again.");

    if (players.some((player) => player.user_id === userId))
      redirect(`/game/${game.id}`);
    if (game.status !== "waiting")
      return fail("That game has already started.");
    if (players.length >= MAX_PLAYERS) return fail("That game is full.");

    const { error: joinError } = await supabase
      .from("game_players")
      .insert({ game_id: game.id, seat: players.length, user_id: userId });
    if (!joinError) redirect(`/game/${game.id}`);
  }
  return fail("Something went wrong. Please try again.");
}

export async function startGame(gameId: string) {
  const userId = await requireUserId();
  const supabase = createAdminClient();

  const { data: players } = await supabase
    .from("game_players")
    .select("seat, user_id")
    .eq("game_id", gameId);
  const isCreator = players?.some(
    ({ seat, user_id }) => seat === 0 && user_id === userId,
  );
  if (!players || !isCreator || players.length < 2) return;

  const { error } = await supabase
    .from("games")
    .update({ status: "active", version: 1 })
    .eq("id", gameId)
    .eq("status", "waiting");
  if (error) throw new Error(`Could not start the game: ${error.message}`);
  revalidatePath(`/game/${gameId}`);
}
