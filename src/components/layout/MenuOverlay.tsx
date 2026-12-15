"use client";

import Image from "next/image";
import { useT } from "@/i18n/client";
import Link from "next/link";
import { forwardRef } from "react";
import type { SiteSettings } from "@/content/types";

type MenuOverlayProps = {
  id: string;
  open: boolean;
  settings: SiteSettings;
  activePath: string;
  onNavigate: () => void;
};

// Full-screen brand-blue menu. Background is the hero footage, blurred.
// Uses the hero video when one is uploaded (only loaded while the menu is open).
export const MenuOverlay = forwardRef<HTMLDivElement, MenuOverlayProps>(
  function MenuOverlay({ id, open, settings, activePath, onNavigate }, ref) {
    const tr = useT();
    const { nav, overlayCta, address, social, hero, scheduleSummary } = settings;

    const socials = [
      social.instagram && { label: "Instagram", href: social.instagram },
      social.tiktok && { label: "TikTok", href: social.tiktok },
      social.spotify && { label: "Spotify", href: social.spotify },
    ].filter(Boolean) as { label: string; href: string }[];

    return (
      <div
        ref={ref}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={tr.nav.siteMenu}
        inert={!open}
        data-lenis-prevent
        className={`fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-brand-blue transition-[clip-path,visibility] duration-700 ease-out-expo ${
          open
            ? "visible [clip-path:inset(0_0_0_0)]"
            : "invisible [clip-path:inset(0_0_100%_0)] delay-100"
        }`}
      >
        {/* Blurred hero footage */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {hero.video && open ? (
            <video
              className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl"
              autoPlay
              muted
              loop
              playsInline
              poster={hero.still.src}
              src={hero.video.mp4}
            />
          ) : (
            <Image src={hero.still.src} alt={hero.still.alt || tr.alt.menuBg} fill sizes="100vw" className="scale-125 object-cover opacity-40 blur-2xl" />
          )}
          <div className="absolute inset-0 bg-brand-blue/70" />
        </div>

        <div className="relative flex min-h-full flex-col justify-between px-gutter pb-8 pt-28 md:px-gutter-lg md:pb-10 md:pt-32">
          <nav aria-label={tr.nav.main}>
            <ul className="flex flex-col">
              {nav.overlay.map((link, i) => {
                const current =
                  link.href === "/" || link.href === "/nl" ? activePath === link.href : activePath.startsWith(link.href);
                return (
                  <li key={link.href} className="overflow-hidden">
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      aria-current={current ? "page" : undefined}
                      style={{ transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}
                      className={`t-display block py-1 text-[clamp(2.25rem,min(9vw,6.6svh),7.5rem)] leading-[0.95] tracking-[-0.03em] transition-[translate,color] duration-700 ease-out-expo hover:text-sky md:hover:translate-x-2 ${
                        open ? "translate-y-0" : "translate-y-full"
                      } ${current ? "text-sky" : "text-white"}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className={`mt-12 flex flex-col gap-6 border-t border-white/30 pt-6 transition-opacity duration-500 md:flex-row md:items-end md:justify-between ${
              open ? "opacity-100 delay-500" : "opacity-0"
            }`}
          >
            <div className="flex flex-col gap-1 text-sm leading-relaxed text-white/85">
              <span>
                {address.street}, {address.postcode} {address.city}
              </span>
              <span>{scheduleSummary}</span>
            </div>
            {socials.length ? (
              <ul className="flex flex-wrap gap-5 text-sm font-medium tracking-[0.08em]">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {overlayCta ? (
              <Link href={overlayCta.href} onClick={onNavigate} className="btn-primary w-full md:w-auto">
                {overlayCta.label}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  },
);
