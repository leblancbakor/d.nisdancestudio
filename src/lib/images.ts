import { urlFor } from "@/sanity/image";

/** Image field as the queries return it (Sanity asset, or seed placeholder). */
export type SanityImage = {
  asset?: { _ref: string };
  _sanityAsset?: string;
  alt?: string;
  hotspot?: { x: number; y: number };
  crop?: unknown;
  dimensions?: { width: number; height: number; aspectRatio: number };
  lqip?: string;
} | null | undefined;

/** What image components receive. */
export type ResolvedImage = {
  src: string;
  alt: string;
  /** CSS object-position from the editor's hotspot. */
  position?: string;
  blurDataURL?: string;
};

const LOCAL = /\/public(\/media\/[^"]+)$/;

export function resolveImage(img: SanityImage, fallbackAlt = ""): ResolvedImage | null {
  if (!img) return null;
  // Editor's alt text wins; otherwise a descriptive default, so no image goes without one.
  const alt = img.alt?.trim() || fallbackAlt;
  const position = img.hotspot
    ? `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%`
    : undefined;

  if (img.asset?._ref) {
    return {
      src: urlFor(img).auto("format").url(),
      alt,
      position,
      blurDataURL: img.lqip,
    };
  }
  // Seed placeholder (no Sanity project yet): serve the file from /public.
  const local = img._sanityAsset?.match(LOCAL)?.[1];
  return local ? { src: local, alt, position } : null;
}

/** Remote images we haven't allow-listed for optimisation (e.g. Instagram CDN). */
export const isExternalImage = (src: string) => /^https?:/.test(src) && !src.startsWith("https://cdn.sanity.io/");
