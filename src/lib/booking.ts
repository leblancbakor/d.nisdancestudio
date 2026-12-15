import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";
import { getBookingSettings, getClasses } from "./content";
import { upcomingOccurrences, type BookingRules, type Occurrence } from "./schedule";
import { weekdayName } from "./format";
import { studioDate } from "./time";
import type { Lang } from "@/i18n/config";

/** Cache tag for trial counts; the booking action expires it after each booking. */
export const TRIAL_COUNTS_TAG = "trial-counts";

/** Booked (not cancelled) trials per "slug|date", from today on. Empty without a database. */
export async function countTrials(now: Date): Promise<Record<string, number>> {
  const sb = db();
  if (!sb) return {};
  const { data, error } = await sb
    .from("trial_bookings")
    .select("class_slug, class_date")
    .gte("class_date", studioDate(now))
    .neq("status", "cancelled")
    .limit(5000);
  if (error) {
    console.error("[trial] count failed:", error);
    return {};
  }
  const out: Record<string, number> = {};
  for (const r of data ?? []) out[`${r.class_slug}|${r.class_date}`] = (out[`${r.class_slug}|${r.class_date}`] ?? 0) + 1;
  return out;
}

async function countTrialsCached(now: Date) {
  "use cache";
  cacheTag(TRIAL_COUNTS_TAG);
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  return countTrials(now);
}

export type TrialClassOption = {
  slug: string;
  title: string;
  /** "K-pop · Fri 18:00" */
  label: string;
  dates: Occurrence[];
};

async function buildOptions(
  now: Date,
  counts: Record<string, number>,
  lang: Lang,
): Promise<{ classes: TrialClassOption[]; rules: BookingRules }> {
  const [classes, { rules, trialSpots, closedNotes }] = await Promise.all([getClasses(lang), getBookingSettings(lang)]);
  const left = (slug: string, date: string) => (trialSpots === null ? null : Math.max(0, trialSpots - (counts[`${slug}|${date}`] ?? 0)));
  return {
    rules,
    classes: classes
      .filter((c) => c.slots.length)
      .map((c) => {
        const first = c.slots[0];
        return {
          slug: c.slug,
          title: c.title,
          label: `${c.title} · ${weekdayName(first.weekday, true, lang)} ${first.start}`,
          // Full and closed dates stay in the list, marked, so visitors see why they can't pick them.
          dates: upcomingOccurrences(c.slots, rules, now, lang, { includeClosed: true, closedNotes }).map((d) => {
            if (d.status) return d;
            const spotsLeft = left(c.slug, d.date);
            return spotsLeft === 0 ? { ...d, status: "full" as const, spotsLeft } : { ...d, spotsLeft };
          }),
        };
      }),
  };
}

/**
 * Classes with their bookable trial dates, for the sign-up form.
 * Cached for 15 minutes; the booking action re-checks the date live.
 */
export async function getTrialOptions(lang: Lang) {
  "use cache";
  cacheTag("sanity", "danceClass", "scheduleSlot", "siteSettings");
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  const now = new Date();
  return buildOptions(now, await countTrialsCached(now), lang);
}

/** Live check used when a booking comes in. */
export async function getTrialOptionsNow(lang: Lang = "en") {
  const now = new Date();
  return buildOptions(now, await countTrials(now), lang);
}
