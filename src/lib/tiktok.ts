import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type TikTokVideo = { url: string; thumb: string; title: string };

type OEmbed = { thumbnail_url?: string; title?: string };

/**
 * Thumbnails for the TikTok links pasted in Sanity, via TikTok's public oEmbed
 * endpoint (no account or API key). TikTok's thumbnail URLs are signed and
 * expire, so this refreshes hourly. A link that fails is skipped.
 */
export async function getTikTokVideos(urls: string[]): Promise<TikTokVideo[]> {
  "use cache";
  cacheTag("tiktok");
  cacheLife({ stale: 300, revalidate: 3600, expire: 21_600 });

  const results = await Promise.all(
    urls.map(async (url): Promise<TikTokVideo | null> => {
      try {
        const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as OEmbed;
        if (!data.thumbnail_url) return null;
        return { url, thumb: data.thumbnail_url, title: (data.title ?? "").trim() };
      } catch (err) {
        console.error("[tiktok] oembed failed:", url, err);
        return null;
      }
    }),
  );
  return results.filter((v): v is TikTokVideo => !!v);
}
