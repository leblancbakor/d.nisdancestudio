import type { Media, NavLink, SiteSettings } from "@/content/types";
import { sanityFetch } from "@/sanity/fetch";
import { urlFor } from "@/sanity/image";
import {
  CLASSES_QUERY,
  EVENTS_QUERY,
  PAGE_QUERY,
  PRICES_QUERY,
  SCHEDULE_QUERY,
  SETTINGS_QUERY,
} from "@/sanity/queries";

// Raw shapes as the queries return them.
export type SanityImage = {
  asset?: { _ref: string };
  alt: string;
  hotspot?: { x: number; y: number };
  crop?: unknown;
  dimensions?: { width: number; height: number; aspectRatio: number };
  lqip?: string;
} | null;

type RawSettings = {
  name?: string;
  logoLines?: string[];
  tagline?: string;
  slogan?: string;
  scheduleSummary?: string;
  seoDescription?: string;
  logoUrl?: string | null;
  address?: Partial<SiteSettings["address"]> & { mapsUrl?: string };
  social?: SiteSettings["social"] & { whatsappNumber?: string };
  nav?: Partial<Record<keyof SiteSettings["nav"], NavLink[] | null>>;
  overlayCta?: NavLink | null;
  hero?: {
    still?: SanityImage;
    stillMobile?: SanityImage;
    videoUrl?: string | null;
    videoMobileUrl?: string | null;
  };
} | null;

// Local test still from the wireframes, used until a hero is uploaded.
const DEFAULT_HERO: Media = { src: "/media/hero-still.jpg", alt: "", width: 1318, height: 518 };

const toMedia = (img: SanityImage | undefined, width = 2400): Media | null => {
  if (!img?.asset) return null;
  const dims = img.dimensions;
  return {
    src: urlFor(img).width(width).auto("format").quality(80).url(),
    alt: img.alt ?? "",
    width: dims?.width ?? width,
    height: dims?.height ?? Math.round(width * 0.5625),
  };
};

const list = (v: NavLink[] | null | undefined) => (v ?? []).filter((l) => l?.label && l?.href);

export async function getSiteSettings(): Promise<SiteSettings> {
  const s = await sanityFetch<RawSettings>({ query: SETTINGS_QUERY, tags: ["siteSettings"] });

  return {
    name: s?.name ?? "D.NIS Dance Studio",
    logoLines: s?.logoLines?.length ? s.logoLines : [s?.name ?? "D.NIS Dance Studio"],
    tagline: s?.tagline ?? "",
    slogan: s?.slogan ?? "",
    seoDescription: s?.seoDescription ?? "",
    logoUrl: s?.logoUrl ?? null,
    address: {
      street: s?.address?.street ?? "",
      postcode: s?.address?.postcode ?? "",
      city: s?.address?.city ?? "",
      mapsUrl: s?.address?.mapsUrl,
    },
    scheduleSummary: s?.scheduleSummary ?? "",
    social: s?.social ?? {},
    nav: {
      homeDesktop: list(s?.nav?.homeDesktop),
      homeMobile: list(s?.nav?.homeMobile),
      innerMobile: list(s?.nav?.innerMobile),
      overlay: list(s?.nav?.overlay),
      footerPages: list(s?.nav?.footerPages),
      legal: list(s?.nav?.legal),
    },
    overlayCta: s?.overlayCta ?? null,
    hero: {
      still: toMedia(s?.hero?.still) ?? DEFAULT_HERO,
      stillMobile: toMedia(s?.hero?.stillMobile, 1400),
      video: s?.hero?.videoUrl ? { mp4: s.hero.videoUrl } : undefined,
      videoMobile: s?.hero?.videoMobileUrl ? { mp4: s.hero.videoMobileUrl } : undefined,
    },
  };
}

// ---------- Collections ----------

export type Slot = { weekday: number; start: string; end: string };

export type DanceClass = {
  _id: string;
  title: string;
  shortTitle?: string;
  slug: string;
  level: "all" | "beginner" | "experienced";
  levelLabel?: string;
  tagline?: string;
  description?: string;
  image: SanityImage;
  slots: Slot[];
};

export type ScheduleSlot = Slot & {
  _id: string;
  danceClass: Pick<DanceClass, "_id" | "title" | "shortTitle" | "slug" | "levelLabel"> | null;
};

export type PricePlan = {
  _id: string;
  title: string;
  sku: string;
  kind: "monthly" | "pass" | "single";
  price: number;
  unitLabel?: string;
  subtitle?: string;
  description?: string;
  classesPerWeek?: number | null;
  credits?: number;
  validityMonths?: number;
  highlight?: boolean;
  highlightLabel?: string;
  ctaLabel?: string;
};

export type StudioEvent = {
  _id: string;
  title: string;
  slug?: string;
  type: "workshop" | "showcase" | "openDay" | "community";
  googleEventId?: string;
  start: string;
  end?: string;
  host?: string;
  venue?: string;
  summary?: string;
  price?: number | null;
  ticketUrl?: string;
  image: SanityImage;
};

export const getClasses = () =>
  sanityFetch<DanceClass[]>({ query: CLASSES_QUERY, tags: ["danceClass", "scheduleSlot"] });

export const getSchedule = () =>
  sanityFetch<ScheduleSlot[]>({ query: SCHEDULE_QUERY, tags: ["scheduleSlot", "danceClass"] });

export const getPricePlans = () => sanityFetch<PricePlan[]>({ query: PRICES_QUERY, tags: ["pricePlan"] });

export const getStudioEvents = () => sanityFetch<StudioEvent[]>({ query: EVENTS_QUERY, tags: ["event"] });

// ---------- Page singletons ----------

export type PageId =
  | "homePage"
  | "aboutPage"
  | "classesPage"
  | "pricesPage"
  | "agendaPage"
  | "communityPage"
  | "contactPage";

/** Raw page document; each page component types the fields it reads (step 3–4). */
export const getPage = <T = Record<string, unknown>>(id: PageId) =>
  sanityFetch<T | null>({ query: PAGE_QUERY, params: { id }, tags: [id, "person"] });
