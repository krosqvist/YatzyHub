"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

// Reloads the page's data whenever something changes in this game.
export function LiveUpdates({ gameId }: { gameId: string }) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const refresh = () => router.refresh();

    // A unique name, so that an old connection still closing can't get in the way.
    const channel = supabase
      .channel(`game-${gameId}-${Math.random()}`, {
        // Only say "SUBSCRIBED" once changes really are being sent.
        config: { postgres_changes_options: { wait: true } },
      })
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "games",
          filter: `id=eq.${gameId}`,
        },
        refresh,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "game_players",
          filter: `game_id=eq.${gameId}`,
        },
        refresh,
      );

    // Log the connection in first, or the database rules would hide every change.
    let stopped = false;
    supabase.realtime.setAuth().then(() => {
      if (stopped) return;
      channel.subscribe((status, error) => {
        // Also runs after a lost connection, to catch up on what was missed.
        if (status === "SUBSCRIBED") refresh();
        else if (error) console.error("Live updates failed:", error);
      });
    });

    // Phones pause the connection while the screen is off.
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      supabase.removeChannel(channel);
    };
  }, [gameId, router]);

  return null;
}
