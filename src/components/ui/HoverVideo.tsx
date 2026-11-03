"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Silent clip layered over a photo. Plays while the pointer is over the
 * surrounding card (desktop) or while the card is in view (touch screens).
 * Nothing loads until the first play; reduced motion keeps the photo.
 */
export function HoverVideo({ src, poster, position = "50% 50%" }: { src?: string | null; poster?: string; position?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    const card = video?.parentElement?.closest("a, li, section, [data-hover-root]") ?? video?.parentElement;
    if (!video || !card || !src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const play = () => {
      video.preload = "auto";
      video.play().catch(() => {});
    };
    const stop = () => {
      video.pause();
      setPlaying(false);
    };
    const onPlaying = () => setPlaying(true);
    video.addEventListener("playing", onPlaying);

    if (window.matchMedia("(hover: hover)").matches) {
      card.addEventListener("pointerenter", play);
      card.addEventListener("pointerleave", stop);
      card.addEventListener("focusin", play);
      card.addEventListener("focusout", stop);
      return () => {
        video.removeEventListener("playing", onPlaying);
        card.removeEventListener("pointerenter", play);
        card.removeEventListener("pointerleave", stop);
        card.removeEventListener("focusin", play);
        card.removeEventListener("focusout", stop);
      };
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()), { threshold: 0.6 });
    io.observe(card);
    return () => {
      video.removeEventListener("playing", onPlaying);
      io.disconnect();
    };
  }, [src]);

  if (!src) return null;
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      style={{ objectPosition: position }}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
    />
  );
}
