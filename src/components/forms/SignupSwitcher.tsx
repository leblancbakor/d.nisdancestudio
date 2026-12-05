"use client";

import { useEffect, useState, type ReactNode } from "react";

type Choice = "trial" | "regular";
type Variant = "a" | "b" | "c";

/** One sign-up area: pick "free trial" or "regular classes", see only that form. */
export function SignupSwitcher({ trial, regular, minPrice }: { trial: ReactNode; regular: ReactNode; minPrice: string }) {
  const [choice, setChoice] = useState<Choice>("trial");
  const [variant, setVariant] = useState<Variant>("a");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVariant((q.get("concept") as Variant) || "a");
    if (q.get("plan") || window.location.hash === "#regular") setChoice("regular");
  }, []);

  const options = [
    { id: "trial" as const, label: "Free trial class", short: "Free trial", sub: "Your first class, to see if it fits.", tag: "Free" },
    { id: "regular" as const, label: "Regular classes", short: "Regular classes", sub: "A monthly plan, class pass or single class.", tag: `From ${minPrice}` },
  ];

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      {variant === "a" ? (
        <div role="tablist" aria-label="Sign up for" className="grid grid-cols-2 border border-white/40 p-1">
          {options.map((o) => (
            <button
              key={o.id}
              role="tab"
              aria-selected={choice === o.id}
              onClick={() => setChoice(o.id)}
              className={`min-h-14 px-3 text-sm tracking-[0.1em] transition-colors md:text-[15px] ${
                choice === o.id ? "bg-white text-ground" : "text-white/80 hover:text-white"
              }`}
            >
              {o.short}
            </button>
          ))}
        </div>
      ) : variant === "b" ? (
        <label className="flex max-w-[560px] flex-col gap-2">
          <span className="text-xs tracking-[0.12em] text-white">I&apos;d like to</span>
          <span className="relative">
            <select
              value={choice}
              onChange={(e) => setChoice(e.target.value as Choice)}
              className="select-chevron h-14 w-full appearance-none border border-white/40 bg-[#0e3d5e] px-4 text-base tracking-[0.06em] text-white"
            >
              <option value="trial">Book my free trial class</option>
              <option value="regular">Sign up for regular classes</option>
            </select>
          </span>
        </label>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {options.map((o) => (
            <button
              key={o.id}
              onClick={() => setChoice(o.id)}
              aria-pressed={choice === o.id}
              className={`flex items-start justify-between gap-4 border p-5 text-left transition-colors md:p-7 ${
                choice === o.id ? "border-white bg-white/10" : "border-white/35 hover:border-white/70"
              }`}
            >
              <span className="flex flex-col gap-2">
                <span className="flex items-center gap-3">
                  <span className={`h-4 w-4 shrink-0 rounded-full border-2 ${choice === o.id ? "border-white bg-white" : "border-white/60"}`} />
                  <span className="t-display text-xl tracking-[-0.01em] md:text-[26px]">{o.label}</span>
                </span>
                <span className="pl-7 text-sm text-white/80">{o.sub}</span>
              </span>
              <span className="shrink-0 text-xs tracking-[0.12em] text-white md:text-[13px]">{o.tag}</span>
            </button>
          ))}
        </div>
      )}

      <div className="max-w-[720px]">
        <div hidden={choice !== "trial"}>{trial}</div>
        <div hidden={choice !== "regular"}>{regular}</div>
      </div>
    </div>
  );
}
