import type { Lang } from "@/i18n/config";

const TZ = "Europe/Amsterdam";
const LOCALE: Record<Lang, string> = { en: "en-GB", nl: "nl-NL" };

const WEEKDAYS: Record<Lang, string[]> = {
  en: ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  nl: ["", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"],
};

export const weekdayName = (n: number, short = false, lang: Lang = "en") => {
  const name = WEEKDAYS[lang][n] ?? "";
  return short ? (lang === "nl" ? name.slice(0, 2) : name.slice(0, 3)) : name;
};

/** "18:00 – 19:00" (en dash: a range, not an em dash). */
export const timeRange = (start: string, end: string) => `${start} – ${end}`;

/** €28, €12.50 (English) / €28, €12,50 (Dutch) */
export const formatPrice = (price: number, lang: Lang = "en") => {
  const n = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `€${lang === "nl" ? n.replace(".", ",") : n}`;
};

const cache = new Map<string, Intl.DateTimeFormat>();
const fmt = (lang: Lang, o: Intl.DateTimeFormatOptions) => {
  const key = lang + JSON.stringify(o);
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TZ, ...o })));
  return f;
};
const noDot = (s: string) => s.replace(".", "");

/** "12 Oct · 20:00" in studio time. Display is uppercased by CSS. */
export function formatEventWhen(iso: string, lang: Lang = "en") {
  const d = new Date(iso);
  const day = noDot(fmt(lang, { day: "numeric", month: "short" }).format(d));
  const time = fmt(lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  return `${day} · ${time}`;
}

/** Big date column: { day: "14", rest: "Nov · 20:00" }. */
export function eventDateParts(iso: string, lang: Lang = "en") {
  const d = new Date(iso);
  return {
    day: fmt(lang, { day: "2-digit" }).format(d),
    rest: `${noDot(fmt(lang, { month: "short" }).format(d))} · ${fmt(lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d)}`,
  };
}

/** "14 Nov 2026" */
export const shortDate = (iso: string, lang: Lang = "en") => noDot(fmt(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)));
