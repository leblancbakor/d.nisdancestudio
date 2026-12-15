/**
 * Builds Dutch content from English content with a translation table
 * (English text → Dutch text). Used for the local seed data and by
 * `npm run nl:fill`, which writes the Dutch copies into Sanity.
 *
 * Walks the same text fields the site reads from the Dutch side (see
 * merge.ts): ids, links, dates, names and images are left alone.
 */
import { NL } from "./nl";

const KEEP = new Set([
  "_id", "_type", "_key", "_ref", "_rev", "_createdAt", "_updatedAt", "_sanityAsset",
  "slug", "href", "url", "sku", "kind", "type", "level", "weekday", "start", "end", "date", "from", "until",
  "email", "phone", "whatsapp", "whatsappNumber", "instagram", "tiktok", "spotify", "youtube", "social",
  "mapsUrl", "playlist", "kvk", "notificationEmail", "bookingEmail", "bookingPhone", "street", "postcode", "city",
  "googleEventId", "ticketUrl", "name", "logoLines", "tiktokVideos", "asset", "crop", "hotspot", "nl",
  "image", "photo", "portrait", "still", "stillMobile", "video", "videoMobile", "logo", "ogImage", "qr", "pressKit",
  "previewVideo", "socialFallback", "danceClass", "watermark", "mapWatermark", "alt",
]);

const looksFixed = (s: string) => /^(https?:|mailto:|tel:|\/|#)/.test(s) || /^\d{4}-\d{2}-\d{2}/.test(s);

type Obj = Record<string, unknown>;

const loose = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const looseCache = new WeakMap<Record<string, string>, Map<string, string>>();
function looseTable(table: Record<string, string>) {
  let m = looseCache.get(table);
  if (!m) looseCache.set(table, (m = new Map(Object.entries(table).map(([k, v]) => [loose(k), v]))));
  return m;
}
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Text-only Dutch version of a value; `missing` collects English texts with no translation yet. */
export function toDutch(value: unknown, missing: Set<string>, table: Record<string, string> = NL): unknown {
  if (typeof value === "string") {
    const s = value.trim();
    if (!s || looksFixed(s)) return undefined;
    // Exact match first; then the same text ignoring capitals and extra spaces
    // (the site shows everything in capitals, so the table can't always know the original casing).
    const one = (t: string) => table[t] ?? looseTable(table).get(loose(t));
    let hit = one(s);
    // A text with several paragraphs: translate paragraph by paragraph (all or nothing).
    if (hit === undefined && /\n\s*\n/.test(s)) {
      const parts = s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      const done = parts.map(one);
      if (done.every((p) => p !== undefined)) hit = done.join("\n\n");
    }
    if (hit === undefined) {
      missing.add(s);
      return undefined;
    }
    return hit;
  }
  if (Array.isArray(value)) {
    const out = value.map((v) => toDutch(v, missing, table));
    // Paragraphs are used as a whole: all translated, or none (no mixed languages).
    if (value.every((v) => typeof v === "string")) return out.every((v) => v !== undefined) && out.length ? out : undefined;
    return out.some((v) => v !== undefined) ? out.map((v, i) => (v === undefined && isObj(value[i]) ? { _key: (value[i] as Obj)._key, _type: (value[i] as Obj)._type } : v)) : undefined;
  }
  if (isObj(value)) {
    const out: Obj = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === "_key" || k === "_type") {
        out[k] = v;
        continue;
      }
      // Internal fields (_id, _rev, _originalId, …) and fixed values are never text to translate.
      if (KEEP.has(k) || k.startsWith("_")) continue;
      const d = toDutch(v, missing, table);
      if (d !== undefined) out[k] = d;
    }
    return Object.keys(out).some((k) => k !== "_key" && k !== "_type") ? out : undefined;
  }
  return undefined;
}

/** Text fields on collection documents that get an "nl" object. */
export const NL_FIELDS: Record<string, string[]> = {
  danceClass: ["title", "shortTitle", "levelLabel", "tagline", "description"],
  pricePlan: ["title", "unitLabel", "unitShort", "subtitle", "description", "highlightLabel", "ctaLabel"],
  event: ["title", "host", "venue", "summary"],
  person: ["role", "label", "bio"],
};

/** The Dutch copy of a singleton ("homePage" → "homePage-nl"), or null when nothing translates. */
export function dutchCopy(doc: Obj, missing: Set<string>, table: Record<string, string> = NL): Obj | null {
  const text = toDutch(doc, missing, table);
  if (!isObj(text)) return null;
  return { ...text, _id: `${doc._id}-nl`, _type: doc._type };
}

/** The "nl" object for a class, plan, event or person. */
export function dutchFields(doc: Obj, missing: Set<string>, table: Record<string, string> = NL): Obj | null {
  const fields = NL_FIELDS[String(doc._type)];
  if (!fields) return null;
  const out: Obj = {};
  for (const f of fields) {
    const v = doc[f];
    // Names stay as they are ("K-pop"), unless the table has a translation.
    const d = f === "title" && typeof v === "string" && !(v.trim() in table) ? undefined : toDutch(v, missing, table);
    if (d !== undefined) out[f] = d;
  }
  return Object.keys(out).length ? out : null;
}

const SINGLETONS = new Set(["siteSettings", "homePage", "aboutPage", "classesPage", "pricesPage", "agendaPage", "communityPage", "contactPage", "bookUsPage", "privacyPage", "termsPage"]);

/** Seed dataset plus its Dutch copies and nl fields (local mode without Sanity). */
export function withDutch(docs: Obj[]): Obj[] {
  const missing = new Set<string>();
  const out: Obj[] = [];
  for (const d of docs) {
    if (SINGLETONS.has(String(d._id))) {
      out.push(d);
      const copy = dutchCopy(d, missing);
      if (copy) out.push(copy);
    } else {
      const nl = dutchFields(d, missing);
      out.push(nl ? { ...d, nl } : d);
    }
  }
  return out;
}

/**
 * Lays new Dutch text into an existing Dutch copy, filling only what's still
 * empty, at any depth: texts someone already wrote (or edited in the Studio)
 * are kept; list items are matched by their key.
 */
export function fillEmpty(existing: unknown, incoming: unknown): unknown {
  if (incoming === undefined || incoming === null) return existing;
  if (existing === undefined || existing === null) return incoming;
  if (typeof existing === "string") return existing.trim() ? existing : incoming;
  if (Array.isArray(existing) && Array.isArray(incoming)) {
    if (existing.every((x) => typeof x === "string")) return existing.some((x) => String(x).trim()) ? existing : incoming;
    const byKey = new Map(existing.filter(isObj).map((x) => [x._key, x]));
    const out = incoming.map((item, i) => {
      const old = isObj(item) && item._key !== undefined ? byKey.get(item._key) : existing[i];
      if (isObj(item) && item._key !== undefined) byKey.delete(item._key);
      return fillEmpty(old, item);
    });
    return [...out, ...byKey.values()];
  }
  if (isObj(existing) && isObj(incoming)) {
    const out: Obj = { ...existing };
    for (const [k, v] of Object.entries(incoming)) out[k] = fillEmpty(existing[k], v);
    return out;
  }
  return existing;
}
