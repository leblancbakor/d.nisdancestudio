"use client";

import Image, { type ImageProps } from "next/image";
import { useCallback, useState } from "react";

/**
 * Image from an outside source (Instagram, TikTok) that fades in over a
 * skeleton once it has loaded, instead of popping in. Use inside a
 * positioned parent with `fill`.
 */
export function FadeImage({ className = "", alt, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  // Already in the browser cache before React hydrated: no load event comes, so check directly.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <>
      <span
        aria-hidden="true"
        className={`skeleton pointer-events-none absolute inset-0 transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`}
      />
      {/* The fade sits on a wrapper, so the image keeps its own transitions (e.g. the hover zoom). */}
      <span className={`absolute inset-0 transition-opacity duration-500 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}>
        <Image {...props} alt={alt} ref={ref} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} className={className} />
      </span>
    </>
  );
}
