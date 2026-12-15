import "server-only";
import type { Metadata } from "next";
import type { SiteSettings } from "@/content/types";
import type { AgendaEvent } from "./agenda";
import { getSiteSettings } from "./content";
import { siteUrl } from "./site";
import { localizePath } from "@/i18n/config";
import { getLang } from "@/i18n/server";

const abs = (src: string) => (src.startsWith("http") ? src : `${siteUrl}${src.startsWith("/") ? "" : "/"}${src}`);

/** Social share image: the one set in Site settings → SEO, else the hero photo. 1200×630 from Sanity's CDN. */
export function shareImage(s: SiteSettings) {
  const src = s.ogImageUrl || s.hero.still.src;
  const url = src.includes("cdn.sanity.io") ? `${src.split("?")[0]}?w=1200&h=630&fit=crop&auto=format` : abs(src);
  return { url, width: 1200, height: 630, alt: s.name };
}

/**
 * Full metadata for a page: title, description, canonical URL and the
 * WhatsApp / Instagram / Google share preview. Each page needs all of it,
 * because Next.js replaces (not merges) openGraph from the layout.
 */
export async function pageMetadata(
  seo: { title: string; description?: string },
  path: string,
  { absoluteTitle = false }: { absoluteTitle?: boolean } = {},
): Promise<Metadata> {
  const [s, lang] = await Promise.all([getSiteSettings(), getLang()]);
  const description = seo.description || s.seoDescription || s.slogan || undefined;
  // Each page in both languages; Google shows the right one per searcher.
  const en = localizePath(path, "en");
  const nl = localizePath(path, "nl");
  const fullTitle = absoluteTitle ? seo.title : `${seo.title} | ${s.name}`;
  const image = shareImage(s);
  return {
    title: absoluteTitle ? { absolute: seo.title } : seo.title,
    description,
    alternates: {
      canonical: lang === "nl" ? nl : en,
      languages: { en, nl, "x-default": en },
    },
    openGraph: {
      type: "website",
      siteName: s.name,
      locale: lang === "nl" ? "nl_NL" : "en_NL",
      alternateLocale: lang === "nl" ? ["en_NL"] : ["nl_NL"],
      url: lang === "nl" ? nl : en,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
  };
}

const sameAs = (s: SiteSettings) =>
  [s.social.instagram, s.social.tiktok, s.social.youtube, s.social.spotify].filter((u): u is string => !!u && u.startsWith("http"));

const postalAddress = (s: SiteSettings) =>
  s.address.street || s.address.city
    ? {
        "@type": "PostalAddress",
        streetAddress: s.address.street || undefined,
        postalCode: s.address.postcode || undefined,
        addressLocality: s.address.city || undefined,
        addressRegion: "Friesland",
        addressCountry: "NL",
      }
    : undefined;

/** Other names people search for; Google uses them to match brand searches. */
const ALT_NAMES = ["DDS", "DDS Leeuwarden", "D.NIS", "DNIS Dance Studio", "dnisdancestudio", "D.NIS Dance Studio Leeuwarden"];

/** The site itself: tells Google which name to show above the result ("site name"). */
export function websiteJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: s.name,
    alternateName: ALT_NAMES,
    url: `${siteUrl}/`,
    publisher: { "@id": `${siteUrl}/#studio` },
    inLanguage: ["en", "nl"],
  };
}

/** The studio as a local business, for Google's knowledge panel and Maps. */
export function studioJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    "@id": `${siteUrl}/#studio`,
    name: s.name,
    alternateName: ALT_NAMES,
    url: siteUrl,
    description: s.seoDescription || s.slogan || undefined,
    logo: s.logoUrl || undefined,
    image: shareImage(s).url,
    address: postalAddress(s),
    hasMap: s.address.mapsUrl || undefined,
    email: s.social.email || undefined,
    sameAs: sameAs(s),
    priceRange: "€€",
    identifier: s.kvk ? { "@type": "PropertyValue", propertyID: "KvK", value: s.kvk } : undefined,
    areaServed: [
      { "@type": "City", name: s.address.city || "Leeuwarden" },
      { "@type": "State", name: "Friesland" },
    ],
  };
}

/** Upcoming agenda items as schema.org Events, so Google can show them as event results. */
export function eventsJsonLd(s: SiteSettings, events: AgendaEvent[]) {
  const address = postalAddress(s);
  return events.map((e) => ({
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.start,
    endDate: e.end || undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: e.summary || undefined,
    image: e.image ? [abs(e.image.src)] : [shareImage(s).url],
    url: `${siteUrl}/agenda#${e.anchor}`,
    location: {
      "@type": "Place",
      name: e.venue && e.venue.toLowerCase() !== "studio" ? e.venue : s.name,
      address: address ?? s.address.city ?? "Leeuwarden",
    },
    organizer: { "@type": "Organization", name: s.name, url: siteUrl },
    performer: e.host ? { "@type": "Person", name: e.host } : undefined,
    offers: {
      "@type": "Offer",
      price: e.price ?? 0,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: e.ticketUrl || `${siteUrl}/agenda#${e.anchor}`,
    },
  }));
}

/** <script type="application/ld+json"> body; "<" escaped so CMS text can't close the tag. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
