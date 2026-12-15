import { lang as rootLang } from "next/root-params";
import { DEFAULT_LANG, isLang, localizePath, type Lang } from "./config";
import { t } from "./dict";

/**
 * Language of the page being rendered, from the /nl prefix. Server Components
 * only: Server Actions and Route Handlers pass the language explicitly.
 */
export async function getLang(): Promise<Lang> {
  const l = await rootLang();
  return isLang(l) ? l : DEFAULT_LANG;
}

/** Language, fixed texts and a link helper for the page being rendered. */
export async function getI18n() {
  const lang = await getLang();
  return { lang, tr: t(lang), href: (path: string) => localizePath(path, lang) };
}
