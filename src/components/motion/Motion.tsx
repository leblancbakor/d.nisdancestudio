"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useLayoutEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

export const MENU_EVENT = "menu:toggle";

/** Scroll to the top, through Lenis when it runs (it owns the scroll position on desktop). */
export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(0, { immediate: reduce, duration: 1.2 });
  else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

// Runs on the server too; layout effects there would warn.
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Smooth scrolling (Lenis), mounted once in the site layout.
 *
 * Scroll animations (useScrollMotion, BUILD_BRIEF motion plan). Pages opt in with data attributes:
 *   data-reveal          fade up when scrolled into view
 *   data-stagger         its children fade up one after another
 *   data-lines           its children rise line by line (headings)
 *   data-script          handwriting accent "writes" on, left to right
 *   data-parallax="0.6"  moves slower than the page (desktop only)
 *   data-hero            home hero: holds briefly while the CTA heading rises (desktop only)
 * Never use ScrollTrigger `pin` here: it reparents DOM nodes React manages.
 * Schedule, price and agenda rows (.row-nudge) stagger in automatically.
 * Mobile gets fades and staggers only. Reduced motion gets nothing.
 */
export function Motion() {
  // Smooth scrolling: desktop with a mouse/trackpad only.
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const desktop = window.matchMedia(
      "(min-width: 768px) and (pointer: fine)",
    ).matches;
    if (reduce || !desktop) return;

    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -96 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onMenu = (e: Event) =>
      (e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start();
    window.addEventListener(MENU_EVENT, onMenu);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      window.removeEventListener(MENU_EVENT, onMenu);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}

/**
 * Scroll animations for the current page. Called from the (site) template,
 * so it runs again on every navigation, and waits until the page has
 * hydrated before touching it.
 */
export function useScrollMotion(scopeRef: React.RefObject<HTMLElement | null>) {
  useIsoLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: gsap.Context | null = null;
    let frame = 0;
    const started = performance.now();

    // Parts of a page can hydrate after this effect runs (streamed segments).
    // Changing their styles first makes React report a hydration mismatch,
    // so wait until every element we animate belongs to React.
    const tryStart = () => {
      const targets = scope.querySelectorAll(MOTION_TARGETS);
      const ready = Array.from(targets).every(isHydrated);
      if (!ready && performance.now() - started < 5000) {
        frame = requestAnimationFrame(tryStart);
        return;
      }
      ctx = setup(scope);
      ScrollTrigger.refresh();
    };
    frame = requestAnimationFrame(tryStart);

    // Images and fonts change heights after load.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", refresh);
      ctx?.revert();
    };
  }, []);
}

const MOTION_TARGETS =
  "[data-reveal],[data-stagger]>*,.row-nudge,[data-lines],[data-script],[data-parallax],[data-hero]";

/** React tags every DOM node it has hydrated with a __reactFiber$… key. */
const isHydrated = (el: Element) =>
  Object.keys(el).some((k) => k.startsWith("__reactFiber$"));

function setup(scope: HTMLElement) {
  const q = <T extends Element = HTMLElement>(sel: string) => Array.from(scope.querySelectorAll<T & Element>(sel)) as T[];
  const below = (el: Element) =>
    el.getBoundingClientRect().top > window.innerHeight * 0.92;
  return gsap.context(() => {
    // Fades: only hide what is still below the fold, so nothing visible flickers.
    const fadeIn = (targets: Element[], stagger = 0.08) => {
      const hidden = targets.filter(below);
      if (!hidden.length) return;
      gsap.set(hidden, { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch(hidden, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger,
            overwrite: true,
          }),
      });
    };

    fadeIn(q<Element>("[data-reveal]"));
    fadeIn(q<Element>("[data-stagger] > *"), 0.1);
    fadeIn(q<Element>(".row-nudge"), 0.07);

    q<HTMLElement>("[data-lines]").forEach((el) => {
      const lines = Array.from(el.children);
      if (!lines.length || !below(el)) return;
      gsap.from(lines, {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });

    q<HTMLElement>("[data-script]").forEach((el, i) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(-20% 100% -20% 0)" },
        {
          clipPath: "inset(-20% -2% -20% 0)",
          duration: 1.4,
          ease: "power2.inOut",
          delay: below(el) ? 0 : 0.4 + i * 0.1,
          scrollTrigger: below(el)
            ? { trigger: el, start: "top 88%", once: true }
            : undefined,
        },
      );
    });

    // Desktop only: pinning and parallax.
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const hero = scope.querySelector<HTMLElement>("[data-hero]");
      if (hero) {
        const media = hero.querySelector("[data-hero-media]");
        const heading = hero.querySelector("[data-hero-cta]");
        // The hold itself is CSS (sticky + spacer in globals.css): a GSAP pin
        // would wrap the hero in a new element, and React then loses track of it.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "+=40%",
            scrub: 0.6,
          },
        });
        if (media) tl.to(media, { scale: 1.06, ease: "none" }, 0);
        if (heading) tl.fromTo(heading, { y: 0 }, { y: -80, ease: "none" }, 0);
      }

      q<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.8;
        const img = el.querySelector("img");
        const range = (1 - speed) * 100;
        if (img) {
          // Image inside a frame: move the photo, keep the frame still.
          gsap.set(img, { scale: 1 + (1 - speed) * 0.6 });
          gsap.fromTo(
            img,
            { yPercent: -range / 4 },
            {
              yPercent: range / 4,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        } else {
          gsap.fromTo(
            el,
            { yPercent: -range / 2 },
            {
              yPercent: range / 2,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
    });
  });
}
