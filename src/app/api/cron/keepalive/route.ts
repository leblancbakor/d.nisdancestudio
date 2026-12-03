import { connection } from "next/server";
import { db } from "@/server/db";

// Daily ping (vercel.json) so Supabase's free plan doesn't pause the
// database after a quiet week. Vercel sends `Authorization: Bearer $CRON_SECRET`.
export async function GET(req: Request) {
  await connection(); // run on every request, never prerendered at build
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const sb = db();
  if (!sb) return Response.json({ ok: true, db: "not configured" });
  const { error } = await sb.from("contact_messages").select("id", { head: true, count: "exact" }).limit(1);
  if (error) {
    console.error("[keepalive] supabase:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
