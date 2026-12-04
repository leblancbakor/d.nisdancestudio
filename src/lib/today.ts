import "server-only";
import { cacheLife } from "next/cache";
import { studioDate } from "./time";

/**
 * Today's date in studio time ("2026-12-04"). Cached, because pages are
 * prerendered: reading the clock directly during a prerender fails the build.
 * Refreshes every 10 minutes, so date-based content switches shortly after midnight.
 */
export async function studioToday(): Promise<string> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 86_400 });
  return studioDate(new Date());
}
