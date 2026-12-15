import { localizePath, type Lang } from "./config";

/**
 * Dutch content model
 *
 * - Page singletons and Site settings have a Dutch copy document with the
 *   same fields, id "<id>-nl" (e.g. "homePage-nl").
 * - Classes, price plans, events and people have an "nl" object with their
 *   text fields.
 *
 * Only TEXT is taken from the Dutch side, and only where it's filled in.
 * Photos, links, prices, dates, switches and the order of list items always
 * come from the English version, so the two languages can't drift apart and
 * an empty Dutch field simply shows the English text.
 */

/** Keys never translated: ids, links, dates, codes, contact details, names. */
const KEEP = new Set([
  "_id", "_type", "_key", "_ref", "_rev", "_createdAt", "_updatedAt",
  "slug", "href", "url", "sku", "kind", "type", "level", "weekday", "start", "end", "date", "from", "until",
  "email", "phone", "whatsapp", "whatsappNumber", "instagram", "tiktok", "spotify", "youtube", "social",
  "mapsUrl", "playlist", "previewUrl", "videoUrl", "videoMobileUrl", "logoUrl", "ogImageUrl", "qrUrl", "pressKitUrl",
  "kvk", "notificationEmail", "bookingEmail", "bookingPhone", "street", "postcode", "city", "googleEventId", "ticketUrl",
  "name", "logoLines", "tiktokVideos", "lqip", "asset", "crop", "hotspot", "dimensions", "nl",
]);

const looksFixed = (s: string) => /^(https?:|mailto:|tel:|\/|#)/.test(s) || /^\d{4}-\d{2}-\d{2}/.test(s);

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const filled = (v: unknown) => typeof v === "string" && v.trim() !== "";

/** English value with Dutch text laid over it where the Dutch side has some. */
export function overlayText<T>(en: T, nl: unknown): T {
  if (nl === null || nl === undefined) return en;
  if (typeof en === "string") return (filled(nl) && !looksFixed(en) ? nl : en) as T;
  if (Array.isArray(en)) {
    if (!Array.isArray(nl) || !nl.length) return en;
    // A list of plain texts (paragraphs, ticker words) is taken as a whole,
    // so a Dutch text with fewer paragraphs doesn't end in English ones.
    if (en.every((x) => typeof x === "string")) {
      const texts = nl.filter(filled);
      return (texts.length ? texts : en) as T;
    }
    return en.map((item, i) => {
      const key = isObj(item) ? item._key : undefined;
      const match = key ? (nl.find((x) => isObj(x) && x._key === key) ?? nl[i]) : nl[i];
      return overlayText(item, match);
    }) as T;
  }
  if (isObj(en)) {
    if (!isObj(nl)) return en;
    const out: Obj = { ...en };
    for (const k of Object.keys(en)) if (!KEEP.has(k) && !(k.startsWith("_") && k !== "_key")) out[k] = overlayText(en[k], nl[k]);
    return out as T;
  }
  return en;
}

/**
 * Final pass over fetched content: applies each item's own "nl" object
 * (classes, plans, events, people) for Dutch, and points every internal link
 * at the right language ("/classes" → "/nl/classes").
 */
export function localizeContent<T>(value: T, lang: Lang): T {
  if (Array.isArray(value)) return value.map((v) => localizeContent(v, lang)) as T;
  if (!isObj(value)) return value;
  let out: Obj = value;
  if (lang === "nl" && isObj(value.nl)) out = overlayText(value, value.nl);
  const next: Obj = {};
  for (const [k, v] of Object.entries(out)) {
    if (k === "nl") continue;
    next[k] = k === "href" && typeof v === "string" ? localizePath(v, lang) : localizeContent(v, lang);
  }
  return next as T;
}
