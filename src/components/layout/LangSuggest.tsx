"use client";

import { useEffect, useState } from "react";
import { LANG_COOKIE } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";
import { rememberLang, useOtherLangHref } from "./LangSwitch";

/**
 * One-time suggestion for visitors whose browser or phone is set to Dutch
 * and who land on an English page. Never redirects by itself; either choice
 * is remembered, so it doesn't come back.
 */
export function LangSuggest() {
  const lang = useLang();
  const tr = useT();
  const nlHref = useOtherLangHref("nl");
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (lang !== "en") return;
    const chosen = document.cookie.split("; ").some((c) => c.startsWith(`${LANG_COOKIE}=`));
    const prefersDutch = (navigator.languages?.length ? navigator.languages : [navigator.language]).slice(0, 2).some((l) => l?.toLowerCase().startsWith("nl"));
    if (!chosen && prefersDutch) {
      // Shown a moment after load, so it never gets in the way of the first paint.
      const timer = window.setTimeout(() => setShow(true), 800);
      return () => window.clearTimeout(timer);
    }
  }, [lang]);

  if (!show) return null;
  return (
    <div
      role="region"
      aria-label="Taal / Language"
      lang="nl"
      className="fixed inset-x-3 bottom-3 z-[70] flex flex-col gap-3 bg-brand-blue px-5 py-4 text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] md:inset-x-auto md:left-6 md:bottom-6 md:max-w-[420px] md:flex-row md:flex-wrap md:items-center md:gap-x-6"
    >
      <p className="w-full text-sm leading-[1.4] tracking-[0.04em]">{tr.lang.suggest}</p>
      <div className="flex items-center gap-6">
        <a href={nlHref} hrefLang="nl" onClick={() => rememberLang("nl")} className="btn-light min-h-11 px-5 text-xs md:text-[13px]">
          {tr.lang.suggestGo}
        </a>
        <button
          type="button"
          lang="en"
          onClick={() => {
            rememberLang("en");
            setShow(false);
          }}
          className="link-underline text-xs md:text-[13px]"
        >
          {tr.lang.suggestStay}
        </button>
      </div>
    </div>
  );
}
