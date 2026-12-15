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
import type { Lang } from "@/i18n/config";
import { getLang } from "@/i18n/server";
import { localizeContent, overlayText } from "@/i18n/merge";
import { t } from "@/i18n/dict";

/** Explicit language (Server Actions, Route Handlers) or the page's own (/nl prefix). */
const langOr = async (lang?: Lang) => lang ?? (await getLang());

/**
 * A singleton in the given language: the English document, with the Dutch
 * copy ("<id>-nl") laid over it for Dutch, and links pointed at the language.
 */
async function fetchDoc<T>(query: string, id: string, tags: string[], lang: Lang): Promise<T> {
  const [en, nl] = await Promise.all([
    sanityFetch<T>({ query, params: { id }, tags }),
    lang === "nl" ? sanityFetch<T | null>({ query, params: { id: `${id}-nl` }, tags }) : null,
  ]);
  return localizeContent(nl ? overlayText(en, nl) : en, lang);
}

async function fetchList<T>(query: string, tags: string[], lang: Lang): Promise<T> {
  return localizeContent(await sanityFetch<T>({ query, tags }), lang);
}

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

/** Default alt texts (in the page's language), used when an image has none in Sanity. */
type Alt = ReturnType<typeof t>["alt"];

// Local test still from the wireframes, used until a hero is uploaded.
const DEFAULT_HERO = (alt: Alt): Media => ({ src: "/media/hero-still.jpg", alt: alt.hero, width: 1318, height: 518 });

const toMedia = (img: SanityImage, alt: Alt, width = 2400): Media | null => {
  const r = resolveImage(img, alt.hero);
  if (!r) return null;
  const d = img?.dimensions;
  return { src: r.src, alt: r.alt, width: d?.width ?? width, height: d?.height ?? Math.round(width * 0.5625) };
};

const list = (v: NavLink[] | null | undefined) => (v ?? []).filter((l) => l?.label && l?.href);

const getRawSettings = (lang: Lang = "en") => fetchDoc<RawSettings>(SETTINGS_QUERY, "siteSettings", ["siteSettings"], lang);

/** Booking rules + notification address. Server-only: never pass to client components whole. */
export async function getBookingSettings(lang: Lang = "en") {
  const b = (await getRawSettings(lang))?.booking;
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
export async function getClosures(lang?: Lang): Promise<Closure[]> {
  const [settings, today] = await Promise.all([getRawSettings(await langOr(lang)), studioToday()]);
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

export async function getSiteSettings(lang?: Lang): Promise<SiteSettings> {
  const l = await langOr(lang);
  const s = await getRawSettings(l);
  const alt = t(l).alt;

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
      still: toMedia(s?.hero?.still, alt) ?? DEFAULT_HERO(alt),
      stillMobile: toMedia(s?.hero?.stillMobile, alt, 1400),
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
  /** English title, for matching Google Calendar entries. */
  titleEn?: string;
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

export const getClasses = async (lang?: Lang) =>
  fetchList<DanceClass[]>(CLASSES_QUERY, ["danceClass", "scheduleSlot"], await langOr(lang));

export const getSchedule = async (lang?: Lang) =>
  fetchList<ScheduleSlot[]>(SCHEDULE_QUERY, ["scheduleSlot", "danceClass"], await langOr(lang));

export const getPricePlans = async (lang?: Lang) => fetchList<PricePlan[]>(PRICES_QUERY, ["pricePlan"], await langOr(lang));

/** Events with their English title kept for matching Google Calendar entries. */
export const getStudioEvents = async (lang?: Lang) => {
  const l = await langOr(lang);
  const [en, local] = await Promise.all([
    sanityFetch<StudioEvent[]>({ query: EVENTS_QUERY, tags: ["event"] }),
    fetchList<StudioEvent[]>(EVENTS_QUERY, ["event"], l),
  ]);
  return local.map((e, i) => ({ ...e, titleEn: en[i]?.title ?? e.title }));
};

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
export const getPage = async <T = Record<string, unknown>>(id: PageId, lang?: Lang) =>
  fetchDoc<T | null>(PAGE_QUERY, id, [id, "person"], await langOr(lang));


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

export async function getHomePage(lang?: Lang) {
  const l = await langOr(lang);
  const h = await fetchDoc<RawHome>(HOME_QUERY, "homePage", ["homePage", "person"], l);
  const alt = t(l).alt;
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
          portrait: resolveImage(f.person.portrait, alt.person(f.person.name, f.person.label ?? f.person.role)),
          teaser: f.teaser ?? f.person.bio?.[0] ?? "",
          link: linkOrNull(f.link),
        }
      : null,
    socialHeading: h?.socialHeading ?? "",
    socialPhotos: (h?.socialFallback ?? [])
      .map((img) => resolveImage(img, alt.social))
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

const features = (f: RawFeature[] | null | undefined, alt: Alt) =>
  (f ?? [])
    .filter((x) => x.title)
    .map((x, i) => ({
      key: x._key ?? String(i),
      title: x.title!,
      body: x.body ?? "",
      image: resolveImage(x.image, alt.feature(x.title!)),
      highlight: !!x.highlight,
    }));

type RawPage = Record<string, unknown> & {
  header?: RawHeader;
  closing?: RawClosing;
  seoTitle?: string;
  seoDescription?: string;
};

const page = async (id: PageId, lang?: Lang) => (await getPage<RawPage>(id, lang)) ?? ({} as RawPage);
/** UI fallback texts in the page's language. */
const ui = async (lang?: Lang) => t(await langOr(lang));

export const seo = (p: RawPage, fallbackTitle: string) => ({
  title: p.seoTitle || fallbackTitle,
  description: p.seoDescription || undefined,
});

export async function getClassesPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("classesPage", lang);
  const form = (f: unknown) => (f ?? {}) as { heading?: string; body?: string; submit?: string; success?: string };
  return {
    seo: seo(p, header(p.header, u.page.classes).title),
    header: header(p.header, u.page.classes),
    ticker: paragraphs(p.ticker as string[]),
    trialCta: (p.trialCta as string) ?? "",
    regularCta: (p.regularCta as string) ?? "",
    signupHeading: (p.signupHeading as string) ?? "",
    signupScript: (p.signupScript as string) ?? "",
    trialForm: form(p.trialForm),
    regularForm: form(p.regularForm),
  };
}

export async function getPricesPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("pricesPage", lang);
  return {
    seo: seo(p, header(p.header, u.page.prices).title),
    header: header(p.header, u.page.prices),
    monthlyHeading: (p.monthlyHeading as string) ?? "",
    paygHeading: (p.paygHeading as string) ?? "",
    faqHeading: (p.faqHeading as string) ?? "",
    faq: features(p.faq as RawFeature[], u.alt),
    closing: closing(p.closing),
  };
}

export async function getAgendaPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("agendaPage", lang);
  return {
    seo: seo(p, header(p.header, u.page.agenda).title),
    header: header(p.header, u.page.agenda),
    subscribe: linkOrNull(p.subscribe as NavLink),
    follow: linkOrNull(p.follow as NavLink),
    allFilterLabel: (p.allFilterLabel as string) || u.agenda.all,
    emptyText: (p.emptyText as string) ?? "",
    classesNote: (p.classesNote as string) ?? "",
    pastHeading: (p.pastHeading as string) ?? "",
    pastScript: (p.pastScript as string) ?? "",
  };
}

export async function getAboutPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("aboutPage", lang);
  const f = p.founderPerson as Person | null | undefined;
  return {
    seo: seo(p, header(p.header, u.page.about).title),
    header: header(p.header, u.page.about),
    introHeading: (p.introHeading as string) ?? "",
    introBody: paragraphs(p.introBody as string[]),
    photo: resolveImage(p.photo as SanityImage, u.alt.about),
    photoCaption: (p.photoCaption as string) ?? "",
    pillars: features(p.pillars as RawFeature[], u.alt),
    founder: f
      ? {
          name: f.name,
          role: f.role ?? "",
          portrait: resolveImage(f.portrait, u.alt.person(f.name, f.label ?? f.role)),
          bio: paragraphs(f.bio),
        }
      : null,
    founderScript: (p.founderScript as string) ?? "",
    closing: closing(p.closing),
  };
}

export async function getCommunityPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("communityPage", lang);
  const music = (p.music ?? {}) as { heading?: string; script?: string; body?: string; playlist?: string };
  const chat = (p.groupChat ?? {}) as { heading?: string; body?: string; cta?: NavLink | null; qrUrl?: string | null };
  return {
    seo: seo(p, header(p.header, u.page.community).title),
    header: header(p.header, u.page.community),
    watermark: (p.watermark as string) ?? "",
    photo: resolveImage(p.photo as SanityImage, u.alt.community),
    primary: linkOrNull(p.primary as NavLink),
    secondary: linkOrNull(p.secondary as NavLink),
    groupChat: {
      heading: chat.heading ?? "",
      body: chat.body ?? "",
      cta: linkOrNull(chat.cta),
      qrUrl: chat.qrUrl ?? null,
    },
    music: {
      heading: music.heading || u.music.heading,
      script: music.script ?? "",
      body: music.body ?? "",
      playlist: music.playlist || null,
    },
    opportunitiesHeading: (p.opportunitiesHeading as string) ?? "",
    opportunitiesScript: (p.opportunitiesScript as string) ?? "",
    opportunities: features(p.opportunities as RawFeature[], u.alt),
    closing: closing(p.closing),
  };
}

export async function getBookUsPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("bookUsPage", lang);
  return {
    seo: seo(p, header(p.header, u.page.bookUs).title),
    header: header(p.header, u.page.bookUs),
    servicesHeading: (p.servicesHeading as string) ?? "",
    servicesScript: (p.servicesScript as string) ?? "",
    services: features(p.services as RawFeature[], u.alt),
    stepsHeading: (p.stepsHeading as string) ?? "",
    steps: features(p.steps as RawFeature[], u.alt),
    formHeading: (p.formHeading as string) || u.bookUs.formHeading,
    formBody: (p.formBody as string) ?? "",
    submitLabel: (p.submitLabel as string) || u.bookUs.submit,
    successText: (p.successText as string) || u.bookUs.success,
    bookingEmail: (p.bookingEmail as string) ?? "",
    bookingPhone: (p.bookingPhone as string) ?? "",
    pressKitUrl: (p.pressKitUrl as string) ?? null,
    faqHeading: (p.faqHeading as string) ?? "",
    faq: features(p.faq as RawFeature[], u.alt),
    closing: closing(p.closing),
  };
}

export async function getContactPage(lang?: Lang) {
  const u = await ui(lang);
  const p = await page("contactPage", lang);
  return {
    seo: seo(p, header(p.header, u.page.contact).title),
    header: header(p.header, u.page.contact),
    formHeading: (p.formHeading as string) ?? "",
    subjectPlaceholder: (p.subjectPlaceholder as string) ?? "",
    submitLabel: (p.submitLabel as string) || u.contact.submit,
    successText: (p.successText as string) ?? "",
    mapHeading: (p.mapHeading as string) ?? "",
    mapWatermark: (p.mapWatermark as string) ?? "",
  };
}

export async function getLegalPage(id: "privacyPage" | "termsPage", lang?: Lang) {
  const u = await ui(lang);
  const fallback = id === "privacyPage" ? u.page.privacy : u.page.terms;
  const p = await page(id, lang);
  return {
    seo: seo(p, header(p.header, fallback).title),
    header: header(p.header, fallback),
    updated: (p.updated as string) ?? "",
    sections: features(p.sections as RawFeature[], u.alt),
  };
}
