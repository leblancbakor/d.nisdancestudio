import { defineQuery } from "next-sanity";

const image = `{ ..., "alt": coalesce(alt, ""), "dimensions": asset->metadata.dimensions, "lqip": asset->metadata.lqip }`;
const linkFields = `{ label, shortLabel, href, accent }`;

export const SETTINGS_QUERY = defineQuery(`*[_id == $id][0]{
  name, logoLines, logoLineSpacing, tagline, slogan, scheduleSummary, seoDescription,
  "logoUrl": logo.asset->url,
  address, kvk, social,
  nav {
    homeDesktop[]${linkFields}, homeMobile[]${linkFields}, innerMobile[]${linkFields},
    overlay[]${linkFields}, footerPages[]${linkFields}, legal[]${linkFields}
  },
  overlayCta${linkFields},
  announcement { enabled, text, link${linkFields}, from, until },
  "booking": booking { trialWeeksAhead, cutoffHours, trialSpotsPerClass, "closedDates": closedDates[].date, "closures": closedDates[]{ date, note }, notificationEmail },
  hero {
    still${image}, stillMobile${image},
    "videoUrl": video.asset->url,
    "videoMobileUrl": videoMobile.asset->url,
    darken
  },
  "ogImageUrl": ogImage.asset->url
}`);

export const CLASSES_QUERY = defineQuery(`*[_type == "danceClass"] | order(order asc){
  _id, title, shortTitle, "slug": slug.current, level, levelLabel, tagline, description,
  image${image},
  "previewUrl": previewVideo.asset->url,
  playlist, nl,
  "slots": *[_type == "scheduleSlot" && active != false && references(^._id)] | order(weekday asc, start asc){ weekday, start, end }
}`);

export const SCHEDULE_QUERY = defineQuery(`*[_type == "scheduleSlot" && active != false] | order(weekday asc, start asc){
  _id, weekday, start, end,
  "danceClass": danceClass->{ _id, title, shortTitle, "slug": slug.current, levelLabel, nl }
}`);

export const PRICES_QUERY = defineQuery(`*[_type == "pricePlan"] | order(order asc){
  _id, title, "sku": sku.current, kind, price, unitLabel, unitShort, subtitle, description,
  classesPerWeek, credits, validityMonths, highlight, highlightLabel, ctaLabel, nl
}`);

export const EVENTS_QUERY = defineQuery(`*[_type == "event"] | order(start asc){
  _id, title, "slug": slug.current, type, googleEventId, start, end, host, venue, summary, price, ticketUrl, nl,
  image${image}
}`);

const person = `{ name, role, label, "slug": slug.current, portrait${image}, bio, nl }`;

// Page singletons share one query: every field, with people and images resolved.
export const PAGE_QUERY = defineQuery(`*[_id == $id][0]{
  ...,
  photo${image},
  "faq": faq[]{ ..., image${image} },
  "pillars": pillars[]{ ..., image${image} },
  "opportunities": opportunities[]{ ..., image${image} },
  "sections": sections[]{ ..., image${image} },
  founder {
    ...,
    "person": person->${person}
  },
  "founderPerson": select(defined(founder._ref) => founder->${person}, defined(founder.person) => founder.person->${person}),
  groupChat { ..., "qrUrl": qr.asset->url },
  "pressKitUrl": pressKit.asset->url,
  "services": services[]{ ..., image${image} },
  "steps": steps[]{ ..., image${image} }
}`);

export const HOME_QUERY = defineQuery(`*[_id == $id][0]{
  heroScript,
  heroCta { heading, primary${linkFields}, secondary${linkFields} },
  ticker,
  positioning { heading, body },
  sections {
    classes, classesLink${linkFields}, schedule, scheduleLink${linkFields}, scheduleRowCta,
    prices, pricesLink${linkFields}, agenda, agendaLink${linkFields}, ticketsLabel, freeLabel
  },
  community { watermark, script, heading, body, primary${linkFields}, secondary${linkFields} },
  founder { teaser, link${linkFields}, "person": person->${person} },
  socialHeading,
  socialFallback[]${image},
  tiktokVideos,
  seoTitle, seoDescription
}`);
