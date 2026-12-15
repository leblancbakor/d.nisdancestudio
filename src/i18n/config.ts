/**
 * Languages. English lives at the root (/classes), Dutch under /nl
 * (/nl/classes). Safe to import from client and server code.
 */
export const LANGS = ["en", "nl"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

/** Cookie set when a visitor picks a language (or dismisses the Dutch suggestion). */
export const LANG_COOKIE = "dds-lang";

/** Site path for a language: "/classes" → "/nl/classes". Leaves external links, mailto, #anchors and /studio alone. */
export function localizePath(href: string, lang: Lang): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const bare = stripLang(href);
  if (/^\/(studio|admin|api)(\/|$)/.test(bare) || /^\/[^/?#]+\.[a-z0-9]+([?#]|$)/i.test(bare)) return bare;
  if (lang === DEFAULT_LANG) return bare;
  return bare === "/" ? "/nl" : `/nl${bare}`;
}

/** "/nl/classes?x#y" → "/classes?x#y" */
export function stripLang(href: string): string {
  const m = href.match(/^\/(en|nl)(?=\/|$|\?|#)(.*)$/);
  if (!m) return href;
  const rest = m[2];
  return rest === "" ? "/" : rest.startsWith("/") ? rest : `/${rest}`;
}

/** Language of a site path, from its prefix. */
export const langOfPath = (pathname: string): Lang => (/^\/nl(\/|$)/.test(pathname) ? "nl" : "en");

/** BCP-47 tags for Intl date formatting. */
export const LOCALE: Record<Lang, string> = { en: "en-GB", nl: "nl-NL" };
