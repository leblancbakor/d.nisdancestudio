"use client";

import { forwardRef } from "react";
import { useT } from "@/i18n/client";

type BurgerProps = {
  open: boolean;
  onToggle: () => void;
  controls: string;
};

// Three hairlines, bottom one shorter. Morphs to an X when open.
export const Burger = forwardRef<HTMLButtonElement, BurgerProps>(function Burger(
  { open, onToggle, controls },
  ref,
) {
  const tr = useT();
  const line =
    "absolute right-0 h-px bg-white transition-[translate,rotate,scale,width,opacity] duration-500 ease-out-expo";

  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? tr.nav.closeMenu : tr.nav.openMenu}
      className="group relative flex h-11 w-11 cursor-pointer items-center justify-end md:w-14"
    >
      {/* --g: gap between lines (6px mobile, 7px desktop) */}
      <span
        aria-hidden="true"
        className="relative block h-[13px] w-8 [--g:6px] md:h-[15px] md:w-10 md:[--g:7px]"
      >
        <span
          className={`${line} top-0 w-full ${
            open ? "translate-y-[var(--g)] rotate-45" : ""
          }`}
        />
        <span
          className={`${line} top-1/2 w-full -translate-y-1/2 ${
            open ? "scale-x-0 opacity-0" : ""
          }`}
        />
        <span
          className={`${line} bottom-0 ${
            open
              ? "w-full -translate-y-[var(--g)] -rotate-45"
              : "w-5 md:w-6 group-hover:w-full"
          }`}
        />
      </span>
    </button>
  );
});
