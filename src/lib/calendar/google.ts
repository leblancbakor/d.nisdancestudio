import "server-only";
import ICAL from "ical.js";
import { cacheLife, cacheTag } from "next/cache";
import type { EventType } from "@/content/event-types";

/** One occurrence of a Google Calendar event, already parsed. */
export type GoogleEvent = {
  uid: string;
  title: string;
  start: string; // ISO
  end: string | null;
  location: string;
  summary: string;
  type: EventType | null;
  host: string;
  price: number | null;
  ticketUrl: string;
};

const PAST_DAYS = 365;
const FUTURE_DAYS = 400;
const MAX_OCCURRENCES = 200;

/**
 * Studio events from the Google Calendar "secret address in iCal format"
 * (env GOOGLE_CALENDAR_ICAL_URL). Refreshed every 10 minutes; on any error
 * the agenda falls back to events entered in Sanity.
 */
export async function getGoogleEvents(): Promise<GoogleEvent[]> {
  "use cache";
  cacheTag("google-calendar");
  cacheLife({ stale: 300, revalidate: 600, expire: 86_400 });

  const url = process.env.GOOGLE_CALENDAR_ICAL_URL;
  if (!url) return [];

  try {
    const res = await fetch(url, { headers: { Accept: "text/calendar" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseIcs(await res.text(), new Date());
  } catch (err) {
    console.error("[agenda] Google Calendar feed failed:", err);
    return [];
  }
}

export function parseIcs(ics: string, now: Date): GoogleEvent[] {
  const root = new ICAL.Component(ICAL.parse(ics));
  for (const tz of root.getAllSubcomponents("vtimezone")) ICAL.TimezoneService.register(tz);

  const from = now.getTime() - PAST_DAYS * 86_400_000;
  const to = now.getTime() + FUTURE_DAYS * 86_400_000;
  const out: GoogleEvent[] = [];

  for (const vevent of root.getAllSubcomponents("vevent")) {
    const ev = new ICAL.Event(vevent);
    if (vevent.getFirstPropertyValue("status") === "CANCELLED") continue;
    // Overrides of single occurrences are handled through the master's iterator.
    if (ev.isRecurrenceException()) continue;

    const base = describe(ev.summary ?? "", ev.description ?? "", ev.location ?? "");
    const push = (start: Date, end: Date | null, uid: string) => {
      const t = start.getTime();
      if (t < from || t > to) return;
      out.push({ ...base, uid, start: start.toISOString(), end: end ? end.toISOString() : null });
    };

    if (ev.isRecurring()) {
      const it = ev.iterator();
      let next;
      let n = 0;
      while ((next = it.next()) && n++ < MAX_OCCURRENCES) {
        const occ = ev.getOccurrenceDetails(next);
        const start = occ.startDate.toJSDate();
        if (start.getTime() > to) break;
        const item = occ.item;
        if (item.component.getFirstPropertyValue("status") === "CANCELLED") continue;
        const d = describe(item.summary ?? "", item.description ?? "", item.location ?? "");
        const t = start.getTime();
        if (t < from) continue;
        out.push({ ...d, uid: `${ev.uid}#${start.toISOString()}`, start: start.toISOString(), end: occ.endDate.toJSDate().toISOString() });
      }
    } else {
      push(ev.startDate.toJSDate(), ev.endDate ? ev.endDate.toJSDate() : null, ev.uid);
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

const TYPE_WORDS: [EventType, RegExp][] = [
  ["workshop", /\bworkshop|masterclass|bootcamp|intensive\b/i],
  ["showcase", /\bshowcase|show|performance|optreden|battle\b/i],
  ["openDay", /\bopen\s?(day|dag|les|class)|proefles|try.?out\b/i],
  ["community", /\bcommunity|jam|open floor|session|meet.?up|party|social\b/i],
];

const TYPE_NAMES: Record<string, EventType> = {
  workshop: "workshop",
  showcase: "showcase",
  "open day": "openDay",
  openday: "openDay",
  community: "community",
};

/**
 * Dinan can add details in the Google event's description, one per line:
 *   Type: workshop | showcase | open day | community
 *   Price: 15          (or Prijs: 15; leave out for free)
 *   Tickets: https://…
 *   Teacher: Name      (or Host:)
 * Everything else becomes the short description on the site.
 */
function describe(title: string, rawDescription: string, location: string) {
  const text = stripHtml(rawDescription);
  let type: EventType | null = null;
  let price: number | null = null;
  let ticketUrl = "";
  let host = "";
  const rest: string[] = [];

  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(type|price|prijs|tickets?|ticket link|teacher|host|docent)\s*:\s*(.+)$/i);
    if (!m) {
      rest.push(line);
      continue;
    }
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "type") type = TYPE_NAMES[value.toLowerCase()] ?? null;
    else if (key === "price" || key === "prijs") {
      const n = Number(value.replace(/[€\s]/g, "").replace(",", "."));
      price = Number.isFinite(n) && n > 0 ? n : null;
    } else if (key.startsWith("ticket")) ticketUrl = value.match(/https?:\/\/\S+/)?.[0] ?? "";
    else host = value;
  }

  if (!type) {
    const hay = `${title}\n${text}`;
    type = TYPE_WORDS.find(([, re]) => re.test(hay))?.[0] ?? null;
  }

  return {
    title: title.trim(),
    location: location.trim(),
    summary: rest.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
    type,
    host,
    price,
    ticketUrl,
  };
}

function stripHtml(s: string) {
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>.*?<\/a>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
