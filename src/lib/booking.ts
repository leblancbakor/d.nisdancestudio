import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getBookingSettings, getClasses } from "./content";
import { upcomingOccurrences, type BookingRules, type Occurrence } from "./schedule";
import { weekdayName } from "./format";

export type TrialClassOption = {
  slug: string;
  title: string;
  /** "K-pop · Fri 18:00" */
  label: string;
  dates: Occurrence[];
};

async function buildOptions(now: Date): Promise<{ classes: TrialClassOption[]; rules: BookingRules }> {
  const [classes, { rules }] = await Promise.all([getClasses(), getBookingSettings()]);
  return {
    rules,
    classes: classes
      .filter((c) => c.slots.length)
      .map((c) => {
        const first = c.slots[0];
        return {
          slug: c.slug,
          title: c.title,
          label: `${c.title} · ${weekdayName(first.weekday, true)} ${first.start}`,
          dates: upcomingOccurrences(c.slots, rules, now),
        };
      }),
  };
}

/**
 * Classes with their bookable trial dates, for the sign-up form.
 * Cached for 15 minutes; the booking action re-checks the date live.
 */
export async function getTrialOptions() {
  "use cache";
  cacheTag("sanity", "danceClass", "scheduleSlot", "siteSettings");
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  return buildOptions(new Date());
}

/** Live check used when a booking comes in. */
export async function getTrialOptionsNow() {
  return buildOptions(new Date());
}
