"use client";

import Link from "next/link";
import { useHref, useT } from "@/i18n/client";

type LogoProps = {
  lines: string[];
  /** Uploaded logo (SVG/PNG from Site settings). Replaces the typeset lines. */
  src?: string | null;
  tagline?: string;
  /** Line height override from Site settings (e.g. 0.8). */
  lineSpacing?: number | null;
  /** "nav" = 18px desktop / 15px mobile; "footer" = 18px / 16px. */
  size?: "nav" | "footer";
  href?: string;
  className?: string;
};

// Stacked logo: the SVG uploaded in Site settings, or a typeset stand-in.
export function Logo({
  lines,
  src,
  tagline,
  lineSpacing,
  size = "nav",
  href = "/",
  className = "",
}: LogoProps) {
  const tr = useT();
  const toLang = useHref();
  const lineSize =
    size === "nav" ? "text-[15px] md:text-[18px]" : "text-[16px] md:text-[18px]";

  return (
    <Link
      href={toLang(href)}
      aria-label={tr.nav.home(lines.join(" "))}
      className={`flex flex-col gap-1.5 text-white hover:text-white ${className}`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- SVG of unknown aspect ratio
        <img src={src} alt={tr.alt.logo(lines.join(" "))} className={size === "nav" ? "h-10 w-auto md:h-12" : "h-11 w-auto md:h-12"} />
      ) : (
        <span aria-hidden="true" className={`t-loud block leading-[0.86] ${lineSize}`} style={lineSpacing ? { lineHeight: lineSpacing } : undefined}>
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      )}
      {tagline ? (
        <span aria-hidden="true" className="hidden text-[9px] tracking-[0.14em] md:block">
          {tagline}
        </span>
      ) : null}
    </Link>
  );
}
