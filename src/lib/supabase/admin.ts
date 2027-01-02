import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv, supabaseSecretKey } from "@/lib/env";

export function createAdminClient() {
  const { url } = supabaseEnv();
  return createClient(url, supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
