import { createHash, createHmac } from "node:crypto";
import { db } from "@/server/db";
import { studioDate } from "@/lib/time";

// Cookieless page-view counter for the stats in /admin. Stores the path,
// where the visitor came from (site name only), device type and country.
// "visitor" is a hash of IP + browser with a secret that changes every day,
// so it can count unique visitors per day but can't identify anyone or
// follow them across days. No IP address is stored.

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|vercel/i;

const device = (ua: string) =>
  /ipad|tablet|(android(?!.*mobile))/i.test(ua) ? "tablet" : /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop";

function source(ref: string | undefined, self: string) {
  if (!ref) return null;
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "").replace(/^(l|lm|m)\./, "");
    return host === self.replace(/^www\./, "") ? null : host;
  } catch {
    return null;
  }
}

/** "Instagram", "ig_bio " → "instagram", "ig_bio": lowercase, safe characters only. */
function label(raw: string | undefined) {
  const v = (raw ?? "").trim().toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 40);
  return v || null;
}

export async function POST(req: Request) {
  const sb = db();
  const ua = req.headers.get("user-agent") ?? "";
  if (!sb || BOT.test(ua)) return new Response(null, { status: 204 });

  let body: { path?: string; referrer?: string; source?: string } = {};
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 204 });
  }
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "";
  if (!path.startsWith("/") || path.startsWith("/studio") || path.startsWith("/admin")) return new Response(null, { status: 204 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const secret = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "dnis").update(studioDate(new Date())).digest();
  const visitor = createHash("sha256").update(secret).update(ip).update(ua).digest("base64url").slice(0, 16);

  const { error } = await sb.from("page_views").insert({
    path,
    // A link label (?utm_source=instagram) wins over the browser's referrer.
    referrer: label(body.source) ?? source(body.referrer, new URL(req.url).hostname),
    device: device(ua),
    country: req.headers.get("x-vercel-ip-country") ?? null,
    visitor,
  });
  if (error && error.code !== "42P01") console.error("[track]", error.message);
  return new Response(null, { status: 204 });
}
