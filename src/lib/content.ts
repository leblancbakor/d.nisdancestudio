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
} from "@/sanity/queries";
import { studioToday } from "./today";

// Raw shapes as the queries return them.
type RawSettings = {
  name?: string;
  logoLines?: string[];
  logoLineSpacing?: number;
  tagline?: string;
  slogan?: string;
  scheduleSummary?: string;
  seoDescription?: string;
  logoUrl?: string | null;
  ogImageUrl?: string | null;
  address?: Partial<SiteSettings["address"]> & { mapsUrl?: string };
  kvk?: string | null;
  social?: SiteSettings["social"] & { whatsappNumber?: string };
  nav?: Partial<Record<keyof SiteSettings["nav"], NavLink[] | null>>;
  overlayCta?: NavLink | null;
  announcement?: { enabled?: boolean; text?: string; link?: NavLink | null; from?: string; until?: string } | null;
  booking?: {
    trialWeeksAhead?: number;
    cutoffHours?: number;
    closedDates?: (string | null)[] | null;
    trialSpotsPerClass?: number | null;
    closures?: ({ date?: string; note?: string } | null)[] | null;
    notificationEmail?: string;
  } | null;
  hero?: {
    still?: SanityImage;
    stillMobile?: SanityImage;
    videoUrl?: string | null;
    videoMobileUrl?: string | null;
    darken?: number | null;
  };
} | null;

/** Default alt texts, used when an image has none in Sanity. */
export const ALT = {
  hero: "Dancers in class at D.NIS Dance Studio in Leeuwarden",
  social: "Dancers at D.NIS Dance Studio in Leeuwarden",
  community: "The D.NIS Dance Studio community in Leeuwarden",
  about: "Dance class at D.NIS Dance Studio in Leeuwarden, Friesland",
  danceClass: (title: string) => `${title} dance class at D.NIS Dance Studio in Leeuwarden`,
  person: (name: string, role?: string) => `${name}${role ? `, ${role.toLowerCase()}` : ""} at D.NIS Dance Studio`,
  feature: (title: string) => `${title} at D.NIS Dance Studio`,
};

// Local test still from the wireframes, used until a hero is uploaded.
const DEFAULT_HERO: Media = { src: "/media/hero-still.jpg", alt: ALT.hero, width: 1318, height: 518 };

const toMedia = (img: SanityImage, width = 2400): Media | null => {
  const r = resolveImage(img, ALT.hero);
  if (!r) return null;
  const d = img?.dimensions;
  return { src: r.src, alt: r.alt, width: d?.width ?? width, height: d?.height ?? Math.round(width * 0.5625) };
};

const list = (v: NavLink[] | null | undefined) => (v ?? []).filter((l) => l?.label && l?.href);

const getRawSettings = () => sanityFetch<RawSettings>({ query: SETTINGS_QUERY, tags: ["siteSettings"] });

/** Booking rules + notification address. Server-only: never pass to client components whole. */
export async function getBookingSettings() {
  const b = (await getRawSettings())?.booking;
  return {
    rules: {
      weeksAhead: b?.trialWeeksAhead ?? 4,
      cutoffHours: b?.cutoffHours ?? 2,
      closedDates: (b?.closedDates ?? []).filter((d): d is string => !!d),
    },
    /** Notes per closed date ("Christmas break"), for showing closed days in the date list. */
    closedNotes: Object.fromEntries((b?.closures ?? []).filter((c) => c?.date).map((c) => [c!.date!, (c!.note ?? "").trim()])),
    /** Max trial bookings per class per day; null = no limit. */
    trialSpots: typeof b?.trialSpotsPerClass === "number" && b.trialSpotsPerClass > 0 ? b.trialSpotsPerClass : null,
    notificationEmail: b?.notificationEmail || process.env.STUDIO_EMAIL || "",
  };
}

export type Closure = { note: string; from: string; to: string; dates: string[] };

/**
 * Upcoming no-class dates (Site settings → Booking), merged into periods:
 * dates in a row with the same note become one "from – to" line.
 */
export async function getClosures(): Promise<Closure[]> {
  const [settings, today] = await Promise.all([getRawSettings(), studioToday()]);
  const raw = settings?.booking?.closures ?? [];
  const items = raw
    .filter((c): c is { date: string; note?: string } => !!c?.date && c.date >= today)
    .map((c) => ({ date: c.date, note: (c.note ?? "").trim() }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const out: Closure[] = [];
  for (const c of items) {
    const last = out.at(-1);
    // Same note and at most two weeks after the previous date: same period.
    const gapDays = last ? (Date.parse(c.date) - Date.parse(last.to)) / 86_400_000 : Infinity;
    if (last && last.note === c.note && gapDays <= 14) {
      last.to = c.date;
      last.dates.push(c.date);
    } else {
      out.push({ note: c.note, from: c.date, to: c.date, dates: [c.date] });
    }
  }
  return out;
}

/** The announcement, if switched on and today (Amsterdam) is within its dates. */
async function activeAnnouncement(a: NonNullable<RawSettings>["announcement"]): Promise<SiteSettings["announcement"]> {
  const text = a?.text?.trim();
  if (!a?.enabled || !text) return null;
  const today = await studioToday();
  if (a.from && today < a.from) return null;
  if (a.until && today > a.until) return null;
  return { text, link: a.link?.href ? a.link : null };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const s = await getRawSettings();

  return {
    name: s?.name ?? "D.NIS Dance Studio",
    logoLines: s?.logoLines?.length ? s.logoLines : [s?.name ?? "D.NIS Dance Studio"],
    logoLineSpacing: typeof s?.logoLineSpacing === "number" ? Math.min(150, Math.max(60, s.logoLineSpacing)) / 100 : null,
    tagline: s?.tagline ?? "",
    slogan: s?.slogan ?? "",
    seoDescription: s?.seoDescription ?? "",
    logoUrl: s?.logoUrl ?? null,
    ogImageUrl: s?.ogImageUrl ?? null,
    address: {
      street: s?.address?.street ?? "",
      postcode: s?.address?.postcode ?? "",
      city: s?.address?.city ?? "",
      mapsUrl: s?.address?.mapsUrl,
    },
    kvk: s?.kvk?.trim() || null,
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
    announcement: await activeAnnouncement(s?.announcement),
    hero: {
      still: toMedia(s?.hero?.still) ?? DEFAULT_HERO,
      stillMobile: toMedia(s?.hero?.stillMobile, 1400),
      video: s?.hero?.videoUrl ? { mp4: s.hero.videoUrl } : undefined,
      videoMobile: s?.hero?.videoMobileUrl ? { mp4: s.hero.videoMobileUrl } : undefined,
      darken: Math.min(90, Math.max(0, s?.hero?.darken ?? 45)),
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
  previewUrl?: string | null;
  playlist?: string | null;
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
  | "contactPage"
  | "bookUsPage"
  | "privacyPage"
  | "termsPage";

/** Raw page document; each page component types the fields it reads (step 3–4). */
export const getPage = <T = Record<string, unknown>>(id: PageId) =>
  sanityFetch<T | null>({ query: PAGE_QUERY, params: { id }, tags: [id, "person"] });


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
  seoTitle?: string;
  seoDescription?: string;
  heroScript?: string;
  heroCta?: { heading?: string; primary?: NavLink | null; secondary?: NavLink | null };
  ticker?: string[];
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
  tiktokVideos?: string[];
} | null;

const isLink = (l: NavLink | null | undefined): l is NavLink => !!l?.label && !!l?.href;
const linkOrNull = (l: NavLink | null | undefined) => (isLink(l) ? l : null);

export async function getHomePage() {
  const h = await sanityFetch<RawHome>({ query: HOME_QUERY, tags: ["homePage", "person"] });
  const s = h?.sections ?? {};
  const f = h?.founder ?? {};

  return {
    seoTitle: h?.seoTitle ?? "",
    seoDescription: h?.seoDescription ?? "",
    heroScript: h?.heroScript ?? "",
    heroCta: {
      headingLines: (h?.heroCta?.heading ?? "").split("\n").map((l) => l.trim()).filter(Boolean),
      primary: linkOrNull(h?.heroCta?.primary),
      secondary: linkOrNull(h?.heroCta?.secondary),
    },
    ticker: (h?.ticker ?? []).filter(Boolean),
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
          portrait: resolveImage(f.person.portrait, ALT.person(f.person.name, f.person.label ?? f.person.role)),
          teaser: f.teaser ?? f.person.bio?.[0] ?? "",
          link: linkOrNull(f.link),
        }
      : null,
    socialHeading: h?.socialHeading ?? "",
    socialPhotos: (h?.socialFallback ?? [])
      .map((img) => resolveImage(img, ALT.social))
      .filter((x): x is ResolvedImage => !!x),
    tiktokVideos: (h?.tiktokVideos ?? []).filter(Boolean).slice(0, 4),
  };
}

export type HomePage = Awaited<ReturnType<typeof getHomePage>>;

// ---------- Inner pages ----------

export const splitLines = (s?: string | null) => (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
export const paragraphs = (p?: (string | null)[] | null) => (p ?? []).filter((x): x is string => !!x);
export { linkOrNull };

type RawHeader = { title?: string; script?: string; intro?: string } | null;
type RawClosing = { kicker?: string; heading?: string; primary?: NavLink | null; secondary?: NavLink | null } | null;
type RawFeature = { _key?: string; title?: string; body?: string; image?: SanityImage; highlight?: boolean };

const header = (h: RawHeader | undefined, fallback: string) => ({
  title: h?.title || fallback,
  script: h?.script ?? "",
  intro: h?.intro ?? "",
});

const closing = (c: RawClosing | undefined) =>
  c?.heading
    ? {
        kicker: c.kicker ?? "",
        headingLines: splitLines(c.heading),
        primary: linkOrNull(c.primary),
        secondary: linkOrNull(c.secondary),
      }
    : null;

const features = (f?: RawFeature[] | null) =>
  (f ?? [])
    .filter((x) => x.title)
    .map((x, i) => ({
      key: x._key ?? String(i),
      title: x.title!,
      body: x.body ?? "",
      image: resolveImage(x.image, ALT.feature(x.title!)),
      highlight: !!x.highlight,
    }));

type RawPage = Record<string, unknown> & {
  header?: RawHeader;
  closing?: RawClosing;
  seoTitle?: string;
  seoDescription?: string;
};

const page = async (id: PageId) => (await getPage<RawPage>(id)) ?? ({} as RawPage);

export const seo = (p: RawPage, fallbackTitle: string) => ({
  title: p.seoTitle || fallbackTitle,
  description: p.seoDescription || undefined,
});

export async function getClassesPage() {
  const p = await page("classesPage");
  const form = (f: unknown) => (f ?? {}) as { heading?: string; body?: string; submit?: string; success?: string };
  return {
    seo: seo(p, header(p.header, "Classes").title),
    header: header(p.header, "Classes"),
    ticker: paragraphs(p.ticker as string[]),
    trialCta: (p.trialCta as string) ?? "",
    regularCta: (p.regularCta as string) ?? "",
    signupHeading: (p.signupHeading as string) ?? "",
    signupScript: (p.signupScript as string) ?? "",
    trialForm: form(p.trialForm),
    regularForm: form(p.regularForm),
  };
}

export async function getPricesPage() {
  const p = await page("pricesPage");
  return {
    seo: seo(p, header(p.header, "Prices").title),
    header: header(p.header, "Prices"),
    monthlyHeading: (p.monthlyHeading as string) ?? "",
    paygHeading: (p.paygHeading as string) ?? "",
    faqHeading: (p.faqHeading as string) ?? "",
    faq: features(p.faq as RawFeature[]),
    closing: closing(p.closing),
  };
}

export async function getAgendaPage() {
  const p = await page("agendaPage");
  return {
    seo: seo(p, header(p.header, "Agenda").title),
    header: header(p.header, "Agenda"),
    subscribe: linkOrNull(p.subscribe as NavLink),
    follow: linkOrNull(p.follow as NavLink),
    allFilterLabel: (p.allFilterLabel as string) || "All",
    emptyText: (p.emptyText as string) ?? "",
    classesNote: (p.classesNote as string) ?? "",
    pastHeading: (p.pastHeading as string) ?? "",
    pastScript: (p.pastScript as string) ?? "",
  };
}

export async function getAboutPage() {
  const p = await page("aboutPage");
  const f = p.founderPerson as Person | null | undefined;
  return {
    seo: seo(p, header(p.header, "About us").title),
    header: header(p.header, "About us"),
    introHeading: (p.introHeading as string) ?? "",
    introBody: paragraphs(p.introBody as string[]),
    photo: resolveImage(p.photo as SanityImage, ALT.about),
    photoCaption: (p.photoCaption as string) ?? "",
    pillars: features(p.pillars as RawFeature[]),
    founder: f
      ? {
          name: f.name,
          role: f.role ?? "",
          portrait: resolveImage(f.portrait, ALT.person(f.name, f.label ?? f.role)),
          bio: paragraphs(f.bio),
        }
      : null,
    founderScript: (p.founderScript as string) ?? "",
    closing: closing(p.closing),
  };
}

export async function getCommunityPage() {
  const p = await page("communityPage");
  const music = (p.music ?? {}) as { heading?: string; script?: string; body?: string; playlist?: string };
  const chat = (p.groupChat ?? {}) as { heading?: string; body?: string; cta?: NavLink | null; qrUrl?: string | null };
  return {
    seo: seo(p, header(p.header, "Community").title),
    header: header(p.header, "Community"),
    watermark: (p.watermark as string) ?? "",
    photo: resolveImage(p.photo as SanityImage, ALT.community),
    primary: linkOrNull(p.primary as NavLink),
    secondary: linkOrNull(p.secondary as NavLink),
    groupChat: {
      heading: chat.heading ?? "",
      body: chat.body ?? "",
      cta: linkOrNull(chat.cta),
      qrUrl: chat.qrUrl ?? null,
    },
    music: {
      heading: music.heading || "What we dance to",
      script: music.script ?? "",
      body: music.body ?? "",
      playlist: music.playlist || null,
    },
    opportunitiesHeading: (p.opportunitiesHeading as string) ?? "",
    opportunitiesScript: (p.opportunitiesScript as string) ?? "",
    opportunities: features(p.opportunities as RawFeature[]),
    closing: closing(p.closing),
  };
}

export async function getBookUsPage() {
  const p = await page("bookUsPage");
  return {
    seo: seo(p, header(p.header, "Book us").title),
    header: header(p.header, "Book us"),
    servicesHeading: (p.servicesHeading as string) ?? "",
    servicesScript: (p.servicesScript as string) ?? "",
    services: features(p.services as RawFeature[]),
    stepsHeading: (p.stepsHeading as string) ?? "",
    steps: features(p.steps as RawFeature[]),
    formHeading: (p.formHeading as string) || "Request a booking",
    formBody: (p.formBody as string) ?? "",
    submitLabel: (p.submitLabel as string) || "Send request",
    successText: (p.successText as string) || "Thanks! We'll get back to you within two working days with ideas and a quote.",
    bookingEmail: (p.bookingEmail as string) ?? "",
    bookingPhone: (p.bookingPhone as string) ?? "",
    pressKitUrl: (p.pressKitUrl as string) ?? null,
    faqHeading: (p.faqHeading as string) ?? "",
    faq: features(p.faq as RawFeature[]),
    closing: closing(p.closing),
  };
}

export async function getContactPage() {
  const p = await page("contactPage");
  return {
    seo: seo(p, header(p.header, "Contact").title),
    header: header(p.header, "Contact"),
    formHeading: (p.formHeading as string) ?? "",
    subjectPlaceholder: (p.subjectPlaceholder as string) ?? "",
    submitLabel: (p.submitLabel as string) || "Send",
    successText: (p.successText as string) ?? "",
    mapHeading: (p.mapHeading as string) ?? "",
    mapWatermark: (p.mapWatermark as string) ?? "",
  };
}

export async function getLegalPage(id: "privacyPage" | "termsPage", fallback: string) {
  const p = await page(id);
  return {
    seo: seo(p, header(p.header, fallback).title),
    header: header(p.header, fallback),
    updated: (p.updated as string) ?? "",
    sections: features(p.sections as RawFeature[]),
  };
}
