"use client";

// Images are resized by Sanity's own CDN, so the browser fetches them straight
// from cdn.sanity.io. No round trip through Next's image optimizer: faster, no
// Vercel image quota, and it works on networks where the optimizer refuses
// to fetch (e.g. NAT64 addresses that look "private").
type LoaderArgs = { src: string; width: number; quality?: number };

export default function imageLoader({ src, width, quality }: LoaderArgs) {
  if (src.startsWith("https://cdn.sanity.io/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("fit", "max");
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  // Local placeholder files in /public: served as-is (the width param is ignored).
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
