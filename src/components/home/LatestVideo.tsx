"use client";

import Image from "next/image";
import { useState } from "react";
import type { NavLink } from "@/content/types";
import { isExternalImage, type ResolvedImage } from "@/lib/images";

type Props = {
  source: "instagram" | "youtube";
  url?: string;
  poster: ResolvedImage | null;
  title: string;
  meta: string;
  blurb: string;
  more: NavLink | null;
  /** Where the poster links when no specific post is set. */
  profileUrl?: string;
};

const youtubeId = (url?: string) =>
  url?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];

// 16:9 stage: poster + play button; the player only loads on click.
// YouTube plays inline (nocookie). Instagram opens the post: its embed is
// not a 16:9 player. The newest post is pulled automatically in step 6.
export function LatestVideo({ source, url, poster, title, meta, blurb, more, profileUrl }: Props) {
  const [playing, setPlaying] = useState(false);
  const ytId = source === "youtube" ? youtubeId(url) : undefined;
  const href = url ?? more?.href ?? profileUrl;

  const stageInner = (
    <>
      {poster ? (
        <Image
          src={poster.src}
          alt=""
          fill
          unoptimized={isExternalImage(poster.src)}
          sizes="(min-width: 768px) calc(100vw - 128px), calc(100vw - 40px)"
          style={{ objectPosition: poster.position ?? "50% 45%" }}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 bg-surface" />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-ground/35 md:bg-[linear-gradient(180deg,rgba(10,10,10,0.1)_0%,rgba(10,10,10,0.55)_100%)]" />
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sky transition-transform duration-500 ease-out-expo group-hover:scale-110 md:h-28 md:w-28"
      >
        <svg viewBox="0 0 36 40" className="ml-1 h-6 w-[22px] md:h-10 md:w-9" fill="none">
          <path d="M4 2L34 20L4 38V2Z" fill="#0a0a0a" />
        </svg>
      </span>
      <span className="t-label absolute left-4 top-4 text-[11px] text-sky md:left-8 md:top-8 md:text-xs">Latest video</span>
      <span className="t-label absolute right-8 top-8 hidden text-white/70 md:block">
        {source === "youtube" ? "YouTube" : "Instagram"}
      </span>
    </>
  );

  const label = title ? `Play: ${title}` : "Play the latest video";
  const stageClass = "group relative block aspect-video w-full overflow-hidden bg-surface";

  return (
    <section data-reveal aria-labelledby="latest-video-title" className="flex flex-col gap-4 px-gutter pt-[72px] md:gap-7 md:px-gutter-lg md:pt-[120px]">
      <h2 id="latest-video-title" className="sr-only">
        Latest video{title ? `: ${title}` : ""}
      </h2>

      {ytId && playing ? (
        <div className="relative aspect-video w-full bg-ground">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`}
            title={title || "Latest video"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      ) : ytId ? (
        <button type="button" onClick={() => setPlaying(true)} aria-label={label} className={`${stageClass} cursor-pointer`}>
          {stageInner}
        </button>
      ) : href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} on Instagram`} className={stageClass}>
          {stageInner}
        </a>
      ) : (
        <div className={stageClass}>{stageInner}</div>
      )}

      {title || meta || blurb || more ? (
        <div className="grid gap-4 md:grid-cols-[1fr_480px] md:gap-16">
          <div className="flex flex-col gap-2.5">
            {title ? <p className="t-display text-[22px] md:text-[32px]">{title}</p> : null}
            {meta ? <p className="text-[13px] tracking-[0.1em] text-faint md:text-sm">{meta}</p> : null}
          </div>
          {blurb || more ? (
            <div className="flex flex-col items-start gap-4">
              {blurb ? <p className="text-[15px] leading-[1.6] text-muted">{blurb}</p> : null}
              {more ? (
                <a href={more.href} target="_blank" rel="noopener noreferrer" className="link-underline">
                  {more.label}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
