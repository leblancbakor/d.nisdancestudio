import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config, has } from "./config";

let client: SupabaseClient | null = null;

/** Service-role client. Server only; never import from client components. */
export function db() {
  if (!has.db) return null;
  client ??= createClient(config.supabaseUrl, config.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
