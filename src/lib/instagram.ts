import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ResolvedImage } from "./images";

export type InstagramPost = {
  id: string;
  url: string;
  isVideo: boolean;
  image: ResolvedImage;
  caption: string;
  timestamp: string;
};

type BeholdPost = {
  id?: string;
  permalink?: string;
  mediaType?: string;
  isReel?: boolean;
  mediaUrl?: string;
  thumbnailUrl?: string;
  sizes?: Record<string, { mediaUrl?: string } | undefined>;
  caption?: string;
  prunedCaption?: string;
  timestamp?: string;
};

/**
 * Newest Instagram posts through a Behold.so JSON feed (env BEHOLD_FEED_URL).
 * Behold handles the Instagram login and token refresh; we only read JSON.
 * Empty when unset or failing, so the CMS photos show instead.
 */
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  "use cache";
  cacheTag("instagram");
  cacheLife({ stale: 300, revalidate: 3600, expire: 86_400 });

  const url = feedUrl(process.env.BEHOLD_FEED_URL);
  if (!url) return [];
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { posts?: BeholdPost[] } | BeholdPost[];
    const posts = Array.isArray(json) ? json : (json.posts ?? []);
    return posts.flatMap((p) => {
      const isVideo = p.mediaType === "VIDEO" || !!p.isReel;
      const src = p.sizes?.large?.mediaUrl || p.sizes?.medium?.mediaUrl || (isVideo ? p.thumbnailUrl : p.mediaUrl);
      if (!p.id || !p.permalink || !src) return [];
      const caption = (p.prunedCaption ?? p.caption ?? "").trim();
      return [
        {
          id: p.id,
          url: p.permalink,
          isVideo,
          image: { src, alt: caption.split("\n")[0].slice(0, 120) || "Instagram post" },
          caption,
          timestamp: p.timestamp ?? "",
        },
      ];
    });
  } catch (err) {
    console.error("[instagram] feed failed:", err);
    return [];
  }
}

/**
 * Forgiving read of BEHOLD_FEED_URL: accepts the full URL, the URL without
 * https://, just the feed ID, or a value pasted with quotes or "KEY=" in front.
 */
function feedUrl(raw: string | undefined): string | null {
  let v = (raw ?? "").trim().replace(/^BEHOLD_FEED_URL\s*=\s*/, "").replace(/^["']|["']$/g, "").trim();
  if (!v) return null;
  if (/^[A-Za-z0-9_-]{10,}$/.test(v)) v = `https://feeds.behold.so/${v}`;
  if (!/^https?:\/\//.test(v)) v = `https://${v}`;
  try {
    return new URL(v).toString();
  } catch {
    console.error("[instagram] BEHOLD_FEED_URL is not a valid link; expected https://feeds.behold.so/<id>");
    return null;
  }
}
