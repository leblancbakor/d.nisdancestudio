import type { Media, NavLink, SiteSettings } from "@/content/types";
import { resolveImage, type ResolvedImage, type SanityImage } from "@/lib/images";
import { sanityFetch } from "@/sanity/fetch";
import {
  CLASSES_QUERY,
  EVENTS_QUERY,
  HOME_QUERY,
  PAGE_QUERY,
  PRICES_QUERY,
  SCHEDULE_QUERY,
  SETTINGS_QUERY,
  UPCOMING_EVENTS_QUERY,
} from "@/sanity/queries";

// Raw shapes as the queries return them.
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

const toMedia = (img: SanityImage, width = 2400): Media | null => {
  const r = resolveImage(img);
  if (!r) return null;
  const d = img?.dimensions;
  return { src: r.src, alt: r.alt, width: d?.width ?? width, height: d?.height ?? Math.round(width * 0.5625) };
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

export type { ResolvedImage, SanityImage };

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
  unitShort?: string;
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

export const getUpcomingEvents = (limit = 3) =>
  sanityFetch<StudioEvent[]>({ query: UPCOMING_EVENTS_QUERY, params: { limit }, tags: ["event"] });

// ---------- Home ----------

type Person = {
  name: string;
  role?: string;
  label?: string;
  slug?: string;
  portrait: SanityImage;
  bio?: string[];
};

type RawHome = {
  heroScript?: string;
  heroCta?: { heading?: string; primary?: NavLink | null; secondary?: NavLink | null };
  ticker?: string[];
  latestVideo?: {
    mode?: "auto" | "manual";
    source?: "instagram" | "youtube";
    url?: string;
    poster?: SanityImage;
    title?: string;
    meta?: string;
    blurb?: string;
    more?: NavLink | null;
  };
  positioning?: { heading?: string; body?: string[] };
  sections?: {
    classes?: string;
    classesLink?: NavLink | null;
    schedule?: string;
    scheduleLink?: NavLink | null;
    scheduleRowCta?: string;
    prices?: string;
    pricesLink?: NavLink | null;
    agenda?: string;
    agendaLink?: NavLink | null;
    ticketsLabel?: string;
    freeLabel?: string;
  };
  community?: {
    watermark?: string;
    script?: string;
    heading?: string;
    body?: string[];
    primary?: NavLink | null;
    secondary?: NavLink | null;
  };
  founder?: { teaser?: string; link?: NavLink | null; person?: Person | null };
  socialHeading?: string;
  socialFallback?: SanityImage[];
} | null;

const isLink = (l: NavLink | null | undefined): l is NavLink => !!l?.label && !!l?.href;
const linkOrNull = (l: NavLink | null | undefined) => (isLink(l) ? l : null);

export async function getHomePage() {
  const h = await sanityFetch<RawHome>({ query: HOME_QUERY, tags: ["homePage", "person"] });
  const s = h?.sections ?? {};
  const v = h?.latestVideo ?? {};
  const f = h?.founder ?? {};

  return {
    heroScript: h?.heroScript ?? "",
    heroCta: {
      headingLines: (h?.heroCta?.heading ?? "").split("\n").map((l) => l.trim()).filter(Boolean),
      primary: linkOrNull(h?.heroCta?.primary),
      secondary: linkOrNull(h?.heroCta?.secondary),
    },
    ticker: (h?.ticker ?? []).filter(Boolean),
    latestVideo: {
      source: v.source ?? "instagram",
      url: v.mode === "manual" ? v.url : undefined,
      poster: resolveImage(v.poster, "Latest video"),
      title: v.title ?? "",
      meta: v.meta ?? "",
      blurb: v.blurb ?? "",
      more: linkOrNull(v.more),
    },
    positioning: {
      headingLines: (h?.positioning?.heading ?? "").split("\n").map((l) => l.trim()).filter(Boolean),
      body: (h?.positioning?.body ?? []).filter(Boolean),
    },
    sections: {
      classes: s.classes ?? "",
      classesLink: linkOrNull(s.classesLink),
      schedule: s.schedule ?? "",
      scheduleLink: linkOrNull(s.scheduleLink),
      scheduleRowCta: s.scheduleRowCta ?? "",
      prices: s.prices ?? "",
      pricesLink: linkOrNull(s.pricesLink),
      agenda: s.agenda ?? "",
      agendaLink: linkOrNull(s.agendaLink),
      ticketsLabel: s.ticketsLabel ?? "",
      freeLabel: s.freeLabel ?? "",
    },
    community: {
      watermark: h?.community?.watermark ?? "",
      script: h?.community?.script ?? "",
      heading: h?.community?.heading ?? "",
      body: (h?.community?.body ?? []).filter(Boolean),
      primary: linkOrNull(h?.community?.primary),
      secondary: linkOrNull(h?.community?.secondary),
    },
    founder: f.person
      ? {
          name: f.person.name,
          label: f.person.label ?? f.person.role ?? "",
          portrait: resolveImage(f.person.portrait, f.person.name),
          teaser: f.teaser ?? f.person.bio?.[0] ?? "",
          link: linkOrNull(f.link),
        }
      : null,
    socialHeading: h?.socialHeading ?? "",
    socialPhotos: (h?.socialFallback ?? [])
      .map((img) => resolveImage(img))
      .filter((x): x is ResolvedImage => !!x),
  };
}

export type HomePage = Awaited<ReturnType<typeof getHomePage>>;
