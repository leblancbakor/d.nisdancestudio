"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NavLink, SiteSettings } from "@/content/types";
import { Burger } from "./Burger";
import { Logo } from "./Logo";
import { MENU_EVENT } from "@/components/motion/Motion";
import { MenuOverlay } from "./MenuOverlay";
import { LangSwitch } from "./LangSwitch";
import { stripLang } from "@/i18n/config";
import { useT } from "@/i18n/client";

const MENU_ID = "site-menu";

function InlineLinks({
  links,
  className,
  hidden,
}: {
  links: NavLink[];
  className: string;
  hidden: boolean;
}) {
  return (
    <ul
      className={`${className} items-center font-semibold tracking-[0.1em] transition-opacity duration-300 ${
        hidden ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={hidden || undefined}
    >
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            tabIndex={hidden ? -1 : undefined}
            className={`inline-flex min-h-11 items-center ${link.accent ? "text-sky hover:text-white" : ""}`}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const isHome = stripLang(pathname) === "/";
  const tr = useT();
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Sticky, but out of the way: slides up while scrolling down, comes back
  // as soon as the visitor scrolls up. Dark backdrop once off the top.
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      if (Math.abs(delta) < 6) return;
      setSolid(y > 24);
      setHidden(delta > 0 && y > 160);
      lastY = y;
    };
    const onTop = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      if (y <= 160) setHidden(false);
    };
    onTop();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onTop);
    };
  }, []);
  // New page: start with the bar visible.
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setHidden(false);
  }

  // While open: lock scroll, make the page behind inert, Escape closes,
  // focus moves into the menu and back to the burger on close.
  useEffect(() => {
    const behind = document.querySelectorAll<HTMLElement>("[data-menu-inert]");
    window.dispatchEvent(new CustomEvent(MENU_EVENT, { detail: open }));
    if (!open) return;

    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    behind.forEach((el) => el.setAttribute("inert", ""));

    const firstLink = overlayRef.current?.querySelector<HTMLElement>("a");
    const focusTimer = window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);

    const burger = burgerRef.current;
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      behind.forEach((el) => el.removeAttribute("inert"));
      burger?.focus({ preventScroll: true });
    };
  }, [open]);

  const { nav } = settings;

  return (
    <>
      <a
        href="#main"
        className="t-label sr-only z-[60] bg-sky px-4 py-3 text-ground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {tr.nav.skip}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color] duration-300 ease-out ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${solid && !open ? "bg-ground/80 backdrop-blur-md" : "bg-transparent"}`}
      >
        {settings.announcement && !open ? (
          <div role="region" aria-label={tr.nav.announcement} className="flex h-[var(--announce-h)] items-center justify-center bg-sky px-gutter text-ground">
            <p className="line-clamp-2 text-center text-xs leading-[1.35] tracking-[0.06em] md:text-[13px]">
              {settings.announcement.text}
              {settings.announcement.link ? (
                <>
                  {" "}
                  <Link href={settings.announcement.link.href} className="font-semibold underline underline-offset-2">
                    {settings.announcement.link.label}
                  </Link>
                </>
              ) : null}
            </p>
          </div>
        ) : null}
        <div
          className={`flex items-center justify-between px-gutter md:h-[var(--spacing-nav-lg)] md:px-gutter-lg ${
            isHome ? "h-20" : "h-[var(--spacing-nav)]"
          }`}
        >
          <Logo
            lines={settings.logoLines}
            lineSpacing={settings.logoLineSpacing}
            src={settings.logoUrl}
            tagline={settings.tagline}
            className={isHome ? "hidden md:flex" : "flex"}
          />

          {/* Home, mobile: links sit left (the hero carries the wordmark). */}
          {isHome ? (
            <InlineLinks
              links={nav.homeMobile}
              hidden={open}
              className="flex gap-5 text-xs md:hidden"
            />
          ) : null}

          <div className="flex items-center gap-[18px] md:gap-9">
            {isHome ? (
              <InlineLinks
                links={nav.homeDesktop}
                hidden={open}
                className="hidden gap-9 text-[13px] md:flex"
              />
            ) : (
              <InlineLinks
                links={nav.innerMobile}
                hidden={open}
                className="flex gap-5 text-xs md:hidden"
              />
            )}
            <LangSwitch hidden={open} />
            <Burger
              ref={burgerRef}
              open={open}
              onToggle={() => setOpen((v) => !v)}
              controls={MENU_ID}
            />
          </div>
        </div>
      </header>

      <MenuOverlay
        ref={overlayRef}
        id={MENU_ID}
        open={open}
        settings={settings}
        activePath={pathname}
        onNavigate={close}
      />
    </>
  );
}
