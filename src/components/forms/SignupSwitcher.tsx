"use client";

import { useT } from "@/i18n/client";
import { useEffect, useState, type ReactNode } from "react";
import { Rich } from "@/components/ui/Rich";

type Choice = "trial" | "regular";
type Option = { id: Choice; title: string; sub: string; tag: string };

/**
 * One sign-up area: two choice cards ("free trial" / "regular classes") and
 * only the chosen form below. ?plan=… (from the Prices page) opens the regular
 * form; #free-trial links open the trial form.
 */
export function SignupSwitcher({
  options,
  trial,
  regular,
  aside,
}: {
  options: [Option, Option];
  trial: ReactNode;
  regular: ReactNode;
  aside?: ReactNode;
}) {
  const tr = useT();
  const [choice, setChoice] = useState<Choice>("trial");

  useEffect(() => {
    const fromUrl = () => {
      const q = new URLSearchParams(window.location.search);
      if (window.location.hash === "#free-trial") return "trial";
      if (q.get("plan") || window.location.hash === "#regular")
        return "regular";
      return null;
    };
    const apply = () => {
      const c = fromUrl();
      if (c) setChoice(c);
      if (window.location.hash === "#free-trial") {
        // The trial form may have been hidden when the browser tried to jump to it.
        requestAnimationFrame(() =>
          document
            .getElementById("free-trial")
            ?.scrollIntoView({ block: "start" }),
        );
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <div
        role="radiogroup"
        aria-label={tr.signup.choose}
        className="grid gap-3 md:grid-cols-2 md:gap-4"
      >
        {options.map((o) => {
          const on = choice === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setChoice(o.id)}
              className={`flex items-start justify-between gap-4 border p-5 text-left transition-[background-color,border-color,transform] duration-200 ease-out active:scale-[0.99] md:p-7 ${
                on
                  ? "border-white bg-white/10"
                  : "border-white/35 hover:border-white/70"
              }`}
            >
              <span className="flex flex-col gap-2">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${on ? "border-white" : "border-white/60"}`}
                  >
                    {on ? (
                      <span className="anim-pop h-1.5 w-1.5 rounded-full bg-white" />
                    ) : null}
                  </span>
                  <span className="t-display text-xl tracking-[-0.01em] md:text-[26px]">
                    {o.title}
                  </span>
                </span>
                {o.sub ? (
                  <span className="pl-7 text-sm leading-[1.5] text-white/80">
                    <Rich text={o.sub} />
                  </span>
                ) : null}
              </span>
              {o.tag ? (
                <span className="shrink-0 pt-1 text-xs tracking-[0.12em] text-white md:text-[13px]">
                  {o.tag}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(260px,360px)] lg:gap-20">
        <div>
          {/* The chosen form eases in; the other stays mounted (hidden) so typed values survive switching. */}
          <div hidden={choice !== "trial"} className={choice === "trial" ? "anim-rise" : ""}>{trial}</div>
          <div hidden={choice !== "regular"} className={choice === "regular" ? "anim-rise" : ""}>{regular}</div>
        </div>
        {aside ? <aside className="hidden lg:block">{aside}</aside> : null}
      </div>
    </div>
  );
}
