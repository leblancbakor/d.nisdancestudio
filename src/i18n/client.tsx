"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LANG, localizePath, type Lang } from "./config";
import { t } from "./dict";

const LangContext = createContext<Lang>(DEFAULT_LANG);

/** Gives client components the page's language (set once in the root layout). */
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
/** Fixed texts in the page's language. */
export const useT = () => t(useContext(LangContext));
/** Site path in the page's language: "/classes" → "/nl/classes". */
export const useHref = () => {
  const lang = useContext(LangContext);
  return (href: string) => localizePath(href, lang);
};
