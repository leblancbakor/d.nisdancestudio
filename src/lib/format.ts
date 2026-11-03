const TZ = "Europe/Amsterdam";

const WEEKDAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const weekdayName = (n: number, short = false) => {
  const name = WEEKDAYS[n] ?? "";
  return short ? name.slice(0, 3) : name;
};

/** "18:00 – 19:00" (en dash: a range, not an em dash). */
export const timeRange = (start: string, end: string) => `${start} – ${end}`;

/** €28, €12.50 */
export const formatPrice = (price: number) =>
  `€${Number.isInteger(price) ? price : price.toFixed(2)}`;

/** "12 Oct · 20:00" in studio time. Display is uppercased by CSS. */
export function formatEventWhen(iso: string) {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: TZ }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ }).format(d);
  return `${day} · ${time}`;
}

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: TZ });
const monFmt = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: TZ });
const hmFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TZ });
const shortDateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });

/** Big date column: { day: "14", rest: "Nov · 20:00" }. */
export function eventDateParts(iso: string) {
  const d = new Date(iso);
  return { day: dayFmt.format(d), rest: `${monFmt.format(d)} · ${hmFmt.format(d)}` };
}

/** "14 Nov 2026" */
export const shortDate = (iso: string) => shortDateFmt.format(new Date(iso));
