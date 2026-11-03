"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useLayoutEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

export const MENU_EVENT = "menu:toggle";

// Runs on the server too; layout effects there would warn.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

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
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    if (reduce || !desktop) return;

    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -96 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onMenu = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    window.addEventListener(MENU_EVENT, onMenu);
    return () => {
      window.removeEventListener(MENU_EVENT, onMenu);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}

/**
 * Scroll animations for the current page. Called from the (site) template,
 * so it runs after the page has hydrated (animating earlier changes the DOM
 * React is about to hydrate) and again on every navigation.
 */
export function useScrollMotion() {
  useIsoLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;
    const ctx = gsap.context(() => {
      // Fades: only hide what is still below the fold, so nothing visible flickers.
      const fadeIn = (targets: Element[], stagger = 0.08) => {
        const hidden = targets.filter(below);
        if (!hidden.length) return;
        gsap.set(hidden, { autoAlpha: 0, y: 32 });
        ScrollTrigger.batch(hidden, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger, overwrite: true }),
        });
      };

      fadeIn(gsap.utils.toArray<Element>("[data-reveal]"));
      fadeIn(gsap.utils.toArray<Element>("[data-stagger] > *"), 0.1);
      fadeIn(gsap.utils.toArray<Element>(".row-nudge"), 0.07);

      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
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

      gsap.utils.toArray<HTMLElement>("[data-script]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(-20% 100% -20% 0)" },
          {
            clipPath: "inset(-20% -2% -20% 0)",
            duration: 1.4,
            ease: "power2.inOut",
            delay: below(el) ? 0 : 0.4 + i * 0.1,
            scrollTrigger: below(el) ? { trigger: el, start: "top 88%", once: true } : undefined,
          },
        );
      });

      // Desktop only: pinning and parallax.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const hero = document.querySelector<HTMLElement>("[data-hero]");
        if (hero) {
          const media = hero.querySelector("[data-hero-media]");
          const heading = hero.querySelector("[data-hero-cta]");
          // The hold itself is CSS (sticky + spacer in globals.css): a GSAP pin
          // would wrap the hero in a new element, and React then loses track of it.
          const tl = gsap.timeline({
            scrollTrigger: { trigger: hero, start: "top top", end: "+=40%", scrub: 0.6 },
          });
          if (media) tl.to(media, { scale: 1.06, ease: "none" }, 0);
          if (heading) tl.fromTo(heading, { y: 0 }, { y: -80, ease: "none" }, 0);
        }

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax) || 0.8;
          const img = el.querySelector("img");
          const range = (1 - speed) * 100;
          if (img) {
            // Image inside a frame: move the photo, keep the frame still.
            gsap.set(img, { scale: 1 + (1 - speed) * 0.6 });
            gsap.fromTo(img, { yPercent: -range / 4 }, {
              yPercent: range / 4,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            });
          } else {
            gsap.fromTo(el, { yPercent: -range / 2 }, {
              yPercent: range / 2,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            });
          }
        });
      });
    });

    // Images and fonts change heights after load.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);
}
