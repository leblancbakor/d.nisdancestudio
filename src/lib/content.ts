import { cacheLife, cacheTag } from "next/cache";
import { fallbackSettings } from "@/content/fallback";
import type { SiteSettings } from "@/content/types";

/**
 * Single entry point for site-wide settings.
 * Step 2 replaces the body with a Sanity GROQ fetch; the tag lets a
 * Sanity webhook call revalidateTag("site-settings") on publish.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("hours");
  return fallbackSettings;
}
