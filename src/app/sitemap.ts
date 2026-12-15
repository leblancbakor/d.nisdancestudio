import type { MetadataRoute } from "next";
import { localizePath } from "@/i18n/config";
import { siteUrl } from "@/lib/site";

const pages = ["/", "/classes", "/prices", "/agenda", "/about", "/community", "/contact", "/book-us", "/privacy", "/terms"];

/** Every page in English and Dutch, each pointing at the other (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap((path) => {
    const languages = { en: `${siteUrl}${localizePath(path, "en")}`, nl: `${siteUrl}${localizePath(path, "nl")}` };
    const base = {
      changeFrequency: (path === "/agenda" ? "weekly" : "monthly") as "weekly" | "monthly",
      alternates: { languages: { ...languages, "x-default": languages.en } },
    };
    return [
      { url: languages.en.replace(/\/$/, ""), priority: path === "/" ? 1 : 0.7, ...base },
      { url: languages.nl, priority: path === "/" ? 0.9 : 0.6, ...base },
    ];
  });
}
