import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { EventType } from "@/content/event-types";
import { getGoogleEvents, type GoogleEvent } from "./calendar/google";
import { getStudioEvents, type StudioEvent } from "./content";
import { resolveImage, type ResolvedImage } from "./images";
import { studioDate } from "./time";
import type { Lang } from "@/i18n/config";

export type AgendaEvent = {
  id: string;
  /** Anchor on the agenda page. */
  anchor: string;
  title: string;
  type: EventType | null;
  start: string;
  end: string | null;
  host: string;
  venue: string;
  summary: string;
  price: number | null;
  ticketUrl: string;
  image: ResolvedImage | null;
  source: "google" | "sanity" | "both";
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const slugify = (s: string) => norm(s).replace(/ /g, "-").slice(0, 60);

function fromGoogle(g: GoogleEvent): AgendaEvent {
  return {
    id: `g:${g.uid}`,
    anchor: `${slugify(g.title)}-${studioDate(new Date(g.start))}`,
    title: g.title,
    type: g.type,
    start: g.start,
    end: g.end,
    host: g.host,
    venue: g.location,
    summary: g.summary,
    price: g.price,
    ticketUrl: g.ticketUrl,
    image: null,
    source: "google",
  };
}

function fromSanity(e: StudioEvent): AgendaEvent {
  return {
    id: `s:${e._id}`,
    anchor: e.slug || `${slugify(e.titleEn ?? e.title)}-${studioDate(new Date(e.start))}`,
    title: e.title,
    type: e.type,
    start: e.start,
    end: e.end ?? null,
    host: e.host ?? "",
    venue: e.venue ?? "",
    summary: e.summary ?? "",
    price: e.price ?? null,
    ticketUrl: e.ticketUrl ?? "",
    image: resolveImage(e.image, e.title),
    source: "sanity",
  };
}

/** Sanity entries add to (and override) the Google event with the same title and date. */
function merge(google: GoogleEvent[], sanity: StudioEvent[]): AgendaEvent[] {
  const used = new Set<string>();
  const key = (title: string, iso: string) => `${norm(title)}|${studioDate(new Date(iso))}`;
  const byKey = new Map(sanity.map((e) => [key(e.titleEn ?? e.title, e.start), e]));
  const byUid = new Map(sanity.filter((e) => e.googleEventId).map((e) => [e.googleEventId!, e]));

  const merged = google.map((g) => {
    const s = byUid.get(g.uid.split("#")[0]) ?? byKey.get(key(g.title, g.start));
    const base = fromGoogle(g);
    if (!s) return base;
    used.add(s._id);
    const o = fromSanity(s);
    return {
      ...base,
      anchor: o.anchor,
      title: o.title || base.title,
      type: o.type ?? base.type,
      host: o.host || base.host,
      venue: o.venue || base.venue,
      summary: o.summary || base.summary,
      price: o.price ?? base.price,
      ticketUrl: o.ticketUrl || base.ticketUrl,
      image: o.image,
      source: "both" as const,
    };
  });

  return [...merged, ...sanity.filter((e) => !used.has(e._id)).map(fromSanity)].sort((a, b) =>
    a.start.localeCompare(b.start),
  );
}

/** All agenda events, split at "now". Refreshed every 10 minutes. */
export async function getAgenda(lang: Lang = "en") {
  "use cache";
  cacheTag("sanity", "event", "google-calendar");
  cacheLife({ stale: 300, revalidate: 600, expire: 86_400 });

  const [google, sanity] = await Promise.all([getGoogleEvents(), getStudioEvents(lang)]);
  const all = merge(google, sanity);
  const now = Date.now();
  const isPast = (e: AgendaEvent) => new Date(e.end ?? e.start).getTime() < now;

  return {
    upcoming: all.filter((e) => !isPast(e)),
    past: all.filter(isPast).reverse(),
  };
}
