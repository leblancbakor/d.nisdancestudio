"use client";

import { useEffect, useState } from "react";
import { scrollToTop } from "@/components/motion/Motion";
import { useT } from "@/i18n/client";

// Round "back to top" button, bottom right, once the visitor is a screen or so down.
export function BackToTop() {
  const tr = useT();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        scrollToTop();
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      aria-label={tr.nav.backToTop}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show || undefined}
      className={`fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-ground/70 text-white backdrop-blur-md transition-[opacity,transform,background-color,color] duration-300 hover:bg-sky hover:text-ground md:bottom-8 md:right-8 md:h-14 md:w-14 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth={2} strokeLinecap="square">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
