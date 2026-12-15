import { CogIcon } from "@sanity/icons/Cog";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";
import { noEmDash } from "../objects";

/**
 * Required on the English documents only: a Dutch copy ("…-nl") takes its
 * photos and settings from the English one, so it may leave them empty.
 */
const isDutchCopy = (id?: string) => (id ?? "").replace(/^drafts\./, "").endsWith("-nl");
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works for every Rule type
const requiredInEnglish = <R extends { custom: (fn: (v: unknown, ctx: any) => true | string) => R }>(r: R): R =>
  r.custom((v, ctx) => (isDutchCopy(ctx.document?._id) || (v !== undefined && v !== null && v !== "") ? true : "Required"));

const links = (name: string, title: string, description?: string) =>
  defineField({ name, title, description, type: "array", of: [defineArrayMember({ type: "link" })] });

const seoFields = [
  defineField({ name: "seoTitle", title: "SEO title", type: "string", group: "seo" }),
  defineField({ name: "seoDescription", title: "SEO description", type: "text", rows: 2, group: "seo", validation: (r) => r.max(160) }),
];
const groups = [
  { name: "content", title: "Content", default: true },
  { name: "seo", title: "SEO" },
];

// ---------- Site settings ----------

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "brand", title: "Brand", default: true },
    { name: "announcement", title: "Announcement" },
    { name: "contact", title: "Contact & social" },
    { name: "navigation", title: "Navigation" },
    { name: "hero", title: "Hero media" },
    { name: "booking", title: "Booking" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "name", type: "string", group: "brand", validation: (r) => requiredInEnglish(r) }),
    defineField({
      name: "announcement",
      title: "Announcement bar",
      type: "object",
      group: "announcement",
      description:
        "A bar at the top of every page, e.g. for a Christmas break. Tip: also add the dates under Booking → No class on these dates, so nobody can book a trial class then.",
      fields: [
        defineField({ name: "enabled", title: "Show the bar", type: "boolean", initialValue: false }),
        defineField({
          name: "text",
          type: "string",
          description: 'One short sentence, e.g. "Christmas break: no classes from 19 December to 8 January. See you on 9 January!"',
          validation: (r) => r.max(140).custom(noEmDash),
        }),
        defineField({ name: "link", title: "Link (optional)", type: "link" }),
        defineField({ name: "from", title: "Show from", type: "date", description: "Optional. Leave empty to show it right away." }),
        defineField({ name: "until", title: "Show until (including)", type: "date", description: "Optional. The bar disappears by itself after this date." }),
      ],
    }),
    defineField({
      name: "logo",
      type: "image",
      group: "brand",
      description: "SVG logo from the brand kit. Until it is uploaded, the logo lines below are typeset.",
      options: { accept: "image/svg+xml,image/png" },
    }),
    defineField({ name: "logoLines", type: "array", group: "brand", of: [{ type: "string" }], validation: (r) => r.min(1) }),
    defineField({
      name: "logoLineSpacing",
      title: "Logo line spacing (%)",
      type: "number",
      group: "brand",
      description:
        "Space between the logo lines, in % of the letter height. 100 = normal, lower = tighter (e.g. 80), higher = looser (e.g. 110). Leave empty for the default. Applies to the typeset logo and the big wordmark on the phone home screen; an uploaded SVG keeps its own spacing.",
      validation: (r) => r.min(60).max(150),
    }),
    defineField({ name: "tagline", type: "string", group: "brand", validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "slogan", type: "string", group: "brand", validation: (r) => r.custom(noEmDash) }),
    defineField({
      name: "address",
      type: "object",
      group: "contact",
      fields: [
        defineField({ name: "street", type: "string" }),
        defineField({ name: "postcode", type: "string" }),
        defineField({ name: "city", type: "string" }),
        defineField({ name: "mapsUrl", title: "Google Maps link", type: "url" }),
      ],
    }),
    defineField({
      name: "kvk",
      title: "KvK number",
      type: "string",
      group: "contact",
      description: "Chamber of Commerce number, shown in the footer.",
      validation: (r) => r.regex(/^\d{8}$/, { name: "8 digits" }),
    }),
    defineField({ name: "scheduleSummary", type: "string", group: "contact", description: 'Footer line, e.g. "Every Friday 18:00 – 21:00"' }),
    defineField({
      name: "social",
      type: "object",
      group: "contact",
      fields: [
        defineField({ name: "instagram", type: "url" }),
        defineField({ name: "tiktok", title: "TikTok", type: "url" }),
        defineField({ name: "youtube", title: "YouTube", type: "url" }),
        defineField({ name: "spotify", type: "url" }),
        defineField({ name: "whatsapp", title: "WhatsApp link", type: "url", description: "https://wa.me/31…" }),
        defineField({ name: "whatsappNumber", title: "WhatsApp number (display)", type: "string" }),
        defineField({ name: "email", type: "string", validation: (r) => r.email() }),
      ],
    }),
    defineField({
      name: "nav",
      title: "Navigation",
      type: "object",
      group: "navigation",
      fields: [
        links("homeDesktop", "Home, desktop", "Links next to the menu button on the home page."),
        links("homeMobile", "Home, mobile"),
        links("innerMobile", "Other pages, mobile"),
        links("overlay", "Full-screen menu"),
        links("footerPages", "Footer: pages"),
        links("legal", "Footer: legal"),
      ],
    }),
    defineField({ name: "overlayCta", title: "Menu button", type: "link", group: "navigation" }),
    defineField({
      name: "hero",
      type: "object",
      group: "hero",
      description: "Full-bleed footage on the home page, also shown blurred behind the menu.",
      fields: [
        defineField({ name: "still", title: "Still / poster (16:9)", type: "imageWithAlt", validation: (r) => requiredInEnglish(r) }),
        defineField({ name: "stillMobile", title: "Still / poster (9:16)", type: "imageWithAlt" }),
        defineField({ name: "video", title: "Video (16:9, MP4)", type: "file", options: { accept: "video/mp4" } }),
        defineField({ name: "videoMobile", title: "Video (9:16, MP4)", type: "file", options: { accept: "video/mp4" } }),
        defineField({
          name: "darken",
          title: "Darken (%)",
          type: "number",
          description: "How much darker the hero video/photo is shown, so the text stays readable. 0 = original, 45 = default, 80 = very dark.",
          initialValue: 45,
          validation: (r) => r.min(0).max(90),
        }),
      ],
    }),
    defineField({
      name: "booking",
      type: "object",
      group: "booking",
      fields: [
        defineField({
          name: "trialWeeksAhead",
          title: "Trial classes bookable (weeks ahead)",
          type: "number",
          initialValue: 4,
          validation: (r) => requiredInEnglish(r).integer().min(1).max(12),
        }),
        defineField({
          name: "cutoffHours",
          title: "Stop bookings this many hours before class",
          type: "number",
          initialValue: 2,
          validation: (r) => requiredInEnglish(r).min(0).max(72),
        }),
        defineField({
          name: "trialSpotsPerClass",
          title: "Max trial bookings per class",
          type: "number",
          description: "How many people can book a free trial for the same class on the same day. When it's full, that date disappears from the trial form. Leave empty for no limit.",
          validation: (r) => r.min(1).max(50).integer(),
        }),
        defineField({
          name: "closedDates",
          title: "No class on these dates",
          description: "Holidays, cancellations. These dates disappear from the trial form and the calendar feed.",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "closedDate",
              fields: [
                defineField({ name: "date", type: "date", validation: (r) => requiredInEnglish(r) }),
                defineField({ name: "note", type: "string", description: 'e.g. "Christmas break"' }),
              ],
              preview: { select: { title: "date", subtitle: "note" } },
            }),
          ],
        }),
        defineField({
          name: "notificationEmail",
          title: "Send booking and contact notifications to",
          type: "string",
          validation: (r) => r.email(),
        }),
      ],
    }),
    defineField({ name: "seoDescription", title: "Default SEO description", type: "text", rows: 2, group: "seo", validation: (r) => r.max(160) }),
    defineField({ name: "ogImage", title: "Social share image", type: "image", group: "seo" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

// ---------- Pages ----------

export const homePage = defineType({
  name: "homePage",
  title: "Home",
  type: "document",
  icon: HomeIcon,
  groups,
  fields: [
    defineField({ name: "heroScript", title: "Hero script line (desktop)", type: "string", group: "content", validation: (r) => r.custom(noEmDash) }),
    defineField({
      name: "heroCta",
      title: "Hero call to action",
      type: "object",
      group: "content",
      fields: [
        defineField({
          name: "heading",
          type: "text",
          rows: 2,
          description: "Anton, the loudest line. Press Enter where the desktop line should break.",
          validation: (r) => requiredInEnglish(r).custom(noEmDash),
        }),
        defineField({ name: "primary", type: "link" }),
        defineField({ name: "secondary", type: "link" }),
      ],
    }),
    defineField({ name: "ticker", type: "array", group: "content", of: [{ type: "string" }], validation: (r) => r.custom(noEmDash) }),
    defineField({
      name: "positioning",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "heading", type: "text", rows: 2, description: "One line per row.", validation: (r) => r.custom(noEmDash) }),
        defineField({ name: "body", type: "paragraphs" }),
      ],
    }),
    defineField({
      name: "sections",
      title: "Section headings",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "classes", type: "string", initialValue: "Classes" }),
        defineField({ name: "classesLink", type: "link" }),
        defineField({ name: "schedule", type: "string", initialValue: "Every Friday" }),
        defineField({ name: "scheduleLink", type: "link" }),
        defineField({ name: "scheduleRowCta", title: "Row button", type: "string", initialValue: "Book trial" }),
        defineField({ name: "prices", type: "string", initialValue: "Prices" }),
        defineField({ name: "pricesLink", type: "link" }),
        defineField({ name: "agenda", type: "string", initialValue: "Agenda" }),
        defineField({ name: "agendaLink", type: "link" }),
        defineField({ name: "ticketsLabel", title: "Event price prefix", type: "string", initialValue: "Tickets" }),
        defineField({ name: "freeLabel", title: "Free event label", type: "string", initialValue: "Free · RSVP" }),
      ],
    }),
    defineField({
      name: "community",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "watermark", type: "string", initialValue: "DDS" }),
        defineField({ name: "script", type: "string" }),
        defineField({ name: "heading", type: "string", validation: (r) => r.custom(noEmDash) }),
        defineField({ name: "body", type: "paragraphs" }),
        defineField({ name: "primary", type: "link" }),
        defineField({ name: "secondary", type: "link" }),
      ],
    }),
    defineField({
      name: "founder",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "person", type: "reference", to: [{ type: "person" }] }),
        defineField({ name: "teaser", type: "text", rows: 3, description: "Short version of the bio for the home page." }),
        defineField({ name: "link", type: "link" }),
      ],
    }),
    defineField({ name: "socialHeading", type: "string", group: "content", initialValue: "@d.nisdancestudio" }),
    defineField({
      name: "socialFallback",
      title: "Social grid photos",
      type: "array",
      group: "content",
      description: "Four photos shown in the social section until the live Instagram feed is connected.",
      of: [defineArrayMember({ type: "imageWithAlt" })],
      validation: (r) => r.max(8),
    }),
    defineField({
      name: "tiktokVideos",
      title: "TikTok videos",
      type: "array",
      group: "content",
      description:
        "Paste up to 4 TikTok video links (open the video on TikTok, Share, Copy link). They show under the Instagram photos; newest first.",
      of: [defineArrayMember({ type: "url", validation: (r) => r.uri({ scheme: ["https"] }).custom((v) => !v || /tiktok\.com\//.test(v) || "Use a TikTok video link") })],
      validation: (r) => r.max(4),
    }),
    ...seoFields,
  ],
  preview: { prepare: () => ({ title: "Home" }) },
});

const page = (
  name: string,
  title: string,
  fields: ReturnType<typeof defineField>[],
) =>
  defineType({
    name,
    title,
    type: "document",
    icon: DocumentTextIcon,
    groups,
    fields: [
      defineField({ name: "header", type: "pageHeader", group: "content", validation: (r) => requiredInEnglish(r) }),
      ...fields.map((f) => ({ ...f, group: "content" })),
      ...seoFields,
    ],
    preview: { prepare: () => ({ title }) },
  });

export const aboutPage = page("aboutPage", "About", [
  defineField({ name: "introHeading", type: "string", validation: (r) => r.custom(noEmDash) }),
  defineField({ name: "introBody", type: "paragraphs" }),
  defineField({ name: "photo", type: "imageWithAlt" }),
  defineField({ name: "photoCaption", type: "string" }),
  defineField({ name: "pillars", title: "Mission / vision / values", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  defineField({ name: "founder", type: "reference", to: [{ type: "person" }] }),
  defineField({ name: "founderScript", type: "string" }),
  defineField({ name: "closing", type: "closing" }),
]);

export const classesPage = page("classesPage", "Classes", [
  defineField({ name: "ticker", type: "array", of: [{ type: "string" }] }),
  defineField({ name: "trialCta", title: "Class row: trial button", type: "string", initialValue: "Book your free trial" }),
  defineField({ name: "regularCta", title: "Class row: sign-up link", type: "string", initialValue: "Sign up for regular classes" }),
  defineField({ name: "signupHeading", type: "string", initialValue: "Sign up" }),
  defineField({ name: "signupScript", type: "string" }),
  defineField({
    name: "trialForm",
    type: "object",
    fields: [
      defineField({ name: "heading", type: "string" }),
      defineField({ name: "body", type: "text", rows: 2 }),
      defineField({ name: "submit", title: "Button", type: "string" }),
      defineField({ name: "success", title: "Message after booking", type: "text", rows: 2 }),
    ],
  }),
  defineField({
    name: "regularForm",
    type: "object",
    fields: [
      defineField({ name: "heading", type: "string" }),
      defineField({ name: "body", type: "text", rows: 2 }),
      defineField({ name: "submit", title: "Button", type: "string" }),
    ],
  }),
]);

export const pricesPage = page("pricesPage", "Prices", [
  defineField({ name: "monthlyHeading", type: "string", initialValue: "Monthly" }),
  defineField({ name: "paygHeading", title: "Pay as you go heading", type: "string", initialValue: "Pay as you go" }),
  defineField({ name: "faqHeading", type: "string", initialValue: "Good to know" }),
  defineField({ name: "faq", title: "Good to know", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  defineField({ name: "closing", type: "closing" }),
]);

export const agendaPage = page("agendaPage", "Agenda", [
  defineField({ name: "subscribe", title: "Add to calendar link", type: "link" }),
  defineField({ name: "follow", title: "Follow link", type: "link" }),
  defineField({ name: "allFilterLabel", type: "string", initialValue: "All" }),
  defineField({ name: "emptyText", title: "Text when nothing is planned", type: "string" }),
  defineField({ name: "classesNote", title: "Classes line", type: "string", description: 'Shown above the list, e.g. "Classes every Friday 18:00 – 21:00"' }),
  defineField({ name: "pastHeading", type: "string", initialValue: "Already happened" }),
  defineField({ name: "pastScript", type: "string" }),
]);

export const communityPage = page("communityPage", "Community", [
  defineField({ name: "watermark", type: "string", initialValue: "DDS" }),
  defineField({ name: "photo", title: "Group photo", type: "imageWithAlt" }),
  defineField({ name: "primary", type: "link" }),
  defineField({ name: "secondary", type: "link" }),
  defineField({
    name: "groupChat",
    type: "object",
    fields: [
      defineField({ name: "heading", type: "string" }),
      defineField({ name: "body", type: "text", rows: 3 }),
      defineField({ name: "cta", type: "link" }),
      defineField({ name: "qr", title: "QR code", type: "image" }),
    ],
  }),
  defineField({
    name: "music",
    title: "Music (Spotify)",
    type: "object",
    description: "Shows the Spotify player on the Community page. Change the playlist in Spotify and the site follows.",
    fields: [
      defineField({ name: "heading", type: "string", initialValue: "What we dance to" }),
      defineField({ name: "script", type: "string" }),
      defineField({ name: "body", type: "text", rows: 2 }),
      defineField({
        name: "playlist",
        title: "Spotify link",
        type: "url",
        description: "Share → Copy link to playlist, in Spotify. Leave empty to hide the section.",
        validation: (r) => r.uri({ scheme: ["https"] }).custom((v) => !v || /open\.spotify\.com\//.test(v) || "Use an open.spotify.com link"),
      }),
    ],
  }),
  defineField({ name: "opportunitiesHeading", type: "string" }),
  defineField({ name: "opportunitiesScript", type: "string" }),
  defineField({ name: "opportunities", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  defineField({ name: "closing", type: "closing" }),
]);

export const contactPage = page("contactPage", "Contact", [
  defineField({ name: "formHeading", type: "string", initialValue: "Send a message" }),
  defineField({ name: "subjectPlaceholder", type: "string" }),
  defineField({ name: "submitLabel", type: "string", initialValue: "Send" }),
  defineField({ name: "successText", title: "Message after sending", type: "string" }),
  defineField({ name: "mapHeading", type: "string" }),
  defineField({ name: "mapWatermark", type: "string", initialValue: "058" }),
]);

export const bookUsPage = page("bookUsPage", "Book us", [
  defineField({ name: "servicesHeading", type: "string", initialValue: "What we do" }),
  defineField({ name: "servicesScript", type: "string" }),
  defineField({
    name: "services",
    title: "What you can book us for",
    type: "array",
    of: [defineArrayMember({ type: "feature" })],
    description: "Each one also becomes an option in the form's \"What for?\" list.",
  }),
  defineField({ name: "stepsHeading", type: "string", initialValue: "How it works" }),
  defineField({ name: "steps", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  defineField({ name: "formHeading", type: "string", initialValue: "Request a booking" }),
  defineField({ name: "formBody", title: "Text above the form", type: "text", rows: 2 }),
  defineField({ name: "submitLabel", title: "Button", type: "string", initialValue: "Send request" }),
  defineField({ name: "successText", title: "Message after sending", type: "text", rows: 2 }),
  defineField({
    name: "bookingEmail",
    type: "string",
    description: "Shown on the page for bookers, and where requests go. Leave empty to use Site settings.",
    validation: (r) => r.email(),
  }),
  defineField({ name: "bookingPhone", title: "Booking phone / WhatsApp number", type: "string" }),
  defineField({ name: "pressKit", title: "Press kit (PDF)", type: "file", options: { accept: "application/pdf" }, description: "Optional: bio, photos, logo, past work. Shown as a download." }),
  defineField({ name: "faqHeading", type: "string", initialValue: "Good to know" }),
  defineField({ name: "faq", title: "Good to know", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  defineField({ name: "closing", type: "closing" }),
]);

const legal = (name: string, title: string) =>
  page(name, title, [
    defineField({ name: "updated", title: "Last updated", type: "date" }),
    defineField({ name: "sections", type: "array", of: [defineArrayMember({ type: "feature" })] }),
  ]);
export const privacyPage = legal("privacyPage", "Privacy");
export const termsPage = legal("termsPage", "Terms");

export const singletonTypes = [
  siteSettings,
  homePage,
  aboutPage,
  classesPage,
  pricesPage,
  agendaPage,
  communityPage,
  contactPage,
  bookUsPage,
  privacyPage,
  termsPage,
];

export const singletonNames = new Set(singletonTypes.map((t) => t.name));
