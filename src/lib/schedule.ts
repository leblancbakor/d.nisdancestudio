import { addDays, dateLabel, isoWeekday, studioDate, studioInstant, studioTime, toMinutes } from "./time";

export type WeeklySlot = { weekday: number; start: string; end: string };

export type BookingRules = {
  /** How far ahead trial classes can be booked. */
  weeksAhead: number;
  /** Bookings close this many hours before the class starts. */
  cutoffHours: number;
  /** "YYYY-MM-DD" dates without classes. */
  closedDates: string[];
};

export type Occurrence = {
  date: string;
  start: string;
  end: string;
  label: string;
  /** Set when the date is shown but can't be booked. */
  status?: "full" | "closed";
  /** Closed-day note from Site settings, e.g. "Christmas break". */
  note?: string;
  /** Trial spots left; null = no limit set. */
  spotsLeft?: number | null;
};

/**
 * Upcoming dates for a weekly class, in studio time, that are still
 * bookable at `now`. Pure: pass `now` so callers decide when "now" is.
 */
export function upcomingOccurrences(
  slots: WeeklySlot[],
  rules: BookingRules,
  now: Date,
  lang: "en" | "nl" = "en",
  /** includeClosed: keep closed days in the list, marked "closed" (for showing them greyed out). */
  opts: { includeClosed?: boolean; closedNotes?: Record<string, string> } = {},
): Occurrence[] {
  const today = studioDate(now);
  const closed = new Set(rules.closedDates);
  const cutoff = now.getTime() + rules.cutoffHours * 3_600_000;
  const out: Occurrence[] = [];

  for (let i = 0; i <= rules.weeksAhead * 7; i++) {
    const date = addDays(today, i);
    const isClosed = closed.has(date);
    if (isClosed && !opts.includeClosed) continue;
    const weekday = isoWeekday(date);
    for (const slot of slots) {
      if (slot.weekday !== weekday) continue;
      if (studioInstant(date, slot.start).getTime() < cutoff) continue;
      out.push({
        date,
        start: slot.start,
        end: slot.end,
        label: dateLabel(date, lang),
        ...(isClosed ? { status: "closed" as const, note: opts.closedNotes?.[date] || undefined } : {}),
      });
    }
  }
  return out.sort((a, b) => (a.date === b.date ? toMinutes(a.start) - toMinutes(b.start) : a.date < b.date ? -1 : 1));
}

/** Is `date` a bookable trial date for these slots right now? */
export const isBookable = (slots: WeeklySlot[], rules: BookingRules, date: string, now: Date) =>
  upcomingOccurrences(slots, rules, now).some((o) => o.date === date);

/** First date on or after `from` that falls on `weekday` (for calendar feeds). */
export function firstOnOrAfter(from: string, weekday: number) {
  let d = from;
  while (isoWeekday(d) !== weekday) d = addDays(d, 1);
  return d;
}

export { studioTime };
