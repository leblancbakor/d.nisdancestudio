"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANG_COOKIE, LANGS, localizePath, stripLang, type Lang } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";

/** Remember the visitor's pick for a year (also stops the Dutch suggestion bar). */
export const rememberLang = (lang: Lang) => {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
};

/** Same page in the other language, with its ?query and #anchor. */
export function useOtherLangHref(to: Lang) {
  const pathname = usePathname();
  const [tail, setTail] = useState("");
  // Query string and hash only exist in the browser.
  useEffect(() => {
    const sync = () => setTail(window.location.search + window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname]);
  return localizePath(stripLang(pathname || "/"), to) + tail;
}

/** "EN / NL" in the header: one tap switches to the same page in the other language. */
export function LangSwitch({ hidden, className = "" }: { hidden?: boolean; className?: string }) {
  const lang = useLang();
  const tr = useT();
  const hrefs = { en: useOtherLangHref("en"), nl: useOtherLangHref("nl") };

  return (
    <nav
      aria-label={tr.lang.switchLabel}
      aria-hidden={hidden || undefined}
      className={`flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] transition-opacity duration-300 md:text-[13px] ${hidden ? "pointer-events-none opacity-0" : "opacity-100"} ${className}`}
    >
      {LANGS.map((l, i) => (
        <span key={l} className="flex items-center gap-1.5">
          {i > 0 ? <span aria-hidden="true" className="text-white/40">/</span> : null}
          {l === lang ? (
            <span aria-current="true" className="inline-flex min-h-11 items-center leading-none">
              <span aria-hidden="true" className="border-b border-white pb-1">{l.toUpperCase()}</span>
              <span className="sr-only">{tr.lang[l]}</span>
            </span>
          ) : (
            <a
              href={hrefs[l]}
              hrefLang={l}
              lang={l}
              tabIndex={hidden ? -1 : undefined}
              onClick={() => rememberLang(l)}
              className="inline-flex min-h-11 items-center leading-none text-white/60 hover:text-white"
            >
              <span aria-hidden="true" className="border-b border-transparent pb-1">{l.toUpperCase()}</span>
              <span className="sr-only">{tr.lang[l]}</span>
            </a>
          )}
        </span>
      ))}
    </nav>
  );
}
