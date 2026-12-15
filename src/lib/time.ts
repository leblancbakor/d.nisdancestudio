// Studio-time helpers. Everything the visitor sees is in Amsterdam time,
// whatever the server's or the browser's own time zone is.

export const STUDIO_TZ = "Europe/Amsterdam";

const ymdFmt = new Intl.DateTimeFormat("en-CA", { timeZone: STUDIO_TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const hmFmt = new Intl.DateTimeFormat("en-GB", { timeZone: STUDIO_TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** "2026-11-06" for an instant, in studio time. */
export const studioDate = (d: Date) => ymdFmt.format(d);

/** "18:00" for an instant, in studio time. */
export const studioTime = (d: Date) => hmFmt.format(d);

/** Minutes since midnight for "HH:MM". */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** ISO weekday (1 = Monday … 7 = Sunday) of a "YYYY-MM-DD" date. */
export const isoWeekday = (ymd: string) => {
  const day = new Date(`${ymd}T12:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
};

/** Add whole days to a "YYYY-MM-DD" date. */
export const addDays = (ymd: string, days: number) => {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** UTC offset of studio time on a given date at a given time, e.g. "+01:00". */
function studioOffset(ymd: string, hhmm: string) {
  // Guess with the offset at noon, then correct once (handles DST days).
  const guess = new Date(`${ymd}T${hhmm}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: STUDIO_TZ, timeZoneName: "longOffset" })
    .formatToParts(guess)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = parts?.match(/GMT([+-]\d{2}):?(\d{2})?/);
  return m ? `${m[1]}:${m[2] ?? "00"}` : "+00:00";
}

/** The instant a studio-time date + time happens. */
export const studioInstant = (ymd: string, hhmm: string) => new Date(`${ymd}T${hhmm}:00${studioOffset(ymd, hhmm)}`);

const fmt = (locale: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: STUDIO_TZ, ...o });
const dayMonthFmt = { en: fmt("en-GB", { day: "numeric", month: "short" }), nl: fmt("nl-NL", { day: "numeric", month: "short" }) };
const weekdayFmt = { en: fmt("en-GB", { weekday: "long" }), nl: fmt("nl-NL", { weekday: "long" }) };

/** "Friday · 7 Nov" / "vrijdag · 7 nov" for a "YYYY-MM-DD" date. */
export const dateLabel = (ymd: string, lang: "en" | "nl" = "en") => {
  const d = new Date(`${ymd}T12:00:00Z`);
  return `${weekdayFmt[lang].format(d)} · ${dayMonthFmt[lang].format(d).replace(".", "")}`;
};
