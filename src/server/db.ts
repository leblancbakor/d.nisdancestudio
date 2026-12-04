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

/**
 * Insert that survives a not-yet-run migration: if the database doesn't have
 * one of the newer optional columns yet, retry without them, so a sign-up is
 * never lost over a missing column.
 */
export async function insertCompat<T extends { error: { code?: string; message: string } | null }>(
  row: Record<string, unknown>,
  optional: string[],
  run: (row: Record<string, unknown>) => PromiseLike<T>,
): Promise<T> {
  const first = await run(row);
  if (first.error && (first.error.code === "PGRST204" || first.error.code === "42703")) {
    console.warn("[db] column missing, run the latest supabase/migrations file:", first.error.message);
    const slim = { ...row };
    for (const k of optional) delete slim[k];
    return run(slim);
  }
  return first;
}
