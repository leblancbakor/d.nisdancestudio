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
 * one of the newer optional columns yet, retry without that column (or, if
 * the error doesn't say which, without all of them), so a sign-up is never
 * lost over a missing column.
 */
export async function insertCompat<T extends { error: { code?: string; message: string } | null }>(
  row: Record<string, unknown>,
  optional: string[],
  run: (row: Record<string, unknown>) => PromiseLike<T>,
): Promise<T> {
  let current = { ...row };
  let result = await run(current);
  for (let i = 0; i <= optional.length; i++) {
    const err = result.error;
    if (!err || (err.code !== "PGRST204" && err.code !== "42703")) return result;
    console.warn("[db] column missing, run the latest supabase/migrations file:", err.message);
    // PGRST204: "Could not find the 'dob' column of …"; 42703: 'column "dob" … does not exist'
    const col = err.message.match(/'([a-z_]+)' column|column "?(?:[a-z_]+\.)?([a-z_]+)"? /)?.slice(1).find(Boolean);
    const next = { ...current };
    if (col && optional.includes(col) && col in next) delete next[col];
    else for (const k of optional) delete next[k];
    if (Object.keys(next).length === Object.keys(current).length) return result;
    current = next;
    result = await run(current);
  }
  return result;
}
