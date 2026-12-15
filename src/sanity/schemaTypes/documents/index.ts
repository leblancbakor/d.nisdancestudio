import { CalendarIcon } from "@sanity/icons/Calendar";
import { ClockIcon } from "@sanity/icons/Clock";
import { CreditCardIcon } from "@sanity/icons/CreditCard";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import { defineField, defineType } from "sanity";
import { EVENT_TYPES } from "../../../content/event-types";
import { noEmDash } from "../objects";

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const timeRule = (v: string | undefined) => (!v || HHMM.test(v) ? true : "Use 24h time, e.g. 18:00");

/**
 * Dutch text for a document: shown on the Dutch site (/nl). Empty fields fall
 * back to the English text; photos, prices and dates always come from the
 * English fields above.
 */
const nlField = (fields: ReturnType<typeof defineField>[]) =>
  defineField({
    name: "nl",
    title: "Nederlands (Dutch)",
    type: "object",
    description: "Text for the Dutch site. Leave a field empty to show the English text there.",
    options: { collapsible: true, collapsed: true },
    fields,
  });
const nlText = (name: string, title?: string, rows?: number) =>
  defineField(rows ? { name, title, type: "text", rows, validation: (r) => r.custom(noEmDash) } : { name, title, type: "string", validation: (r) => r.custom(noEmDash) });

const orderField = defineField({
  name: "order",
  title: "Sort order",
  type: "number",
  description: "Lower numbers show first.",
  initialValue: 10,
});

export const danceClass = defineType({
  name: "danceClass",
  title: "Class",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().custom(noEmDash) }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "shortTitle", type: "string", description: 'Used where space is tight, e.g. "Urban Exp."' }),
    defineField({
      name: "level",
      type: "string",
      options: {
        list: [
          { title: "All levels", value: "all" },
          { title: "Beginners", value: "beginner" },
          { title: "Experienced", value: "experienced" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "levelLabel", type: "string", description: 'Shown on the site, e.g. "All levels"' }),
    defineField({ name: "tagline", type: "string", description: 'One short line for cards, e.g. "Choreo to current K-pop"', validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "description", type: "text", rows: 4, validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "image", type: "imageWithAlt" }),
    defineField({
      name: "previewVideo",
      title: "Hover video (MP4)",
      type: "file",
      options: { accept: "video/mp4" },
      description:
        "Optional. A short silent clip (5–10 seconds, under 8 MB) that plays instead of the photo when someone hovers over the class. On phones it plays when the class scrolls into view.",
    }),
    defineField({
      name: "playlist",
      title: "Class playlist (Spotify)",
      type: "url",
      description: "Optional. Share → Copy link to playlist, in Spotify. Shown under the class on the Classes page.",
      validation: (r) => r.uri({ scheme: ["https"] }).custom((v) => !v || /open\.spotify\.com\//.test(v) || "Use an open.spotify.com link"),
    }),
    nlField([
      nlText("title"),
      nlText("shortTitle"),
      nlText("levelLabel", "Level label"),
      nlText("tagline"),
      nlText("description", undefined, 4),
    ]),
    orderField,
  ],
  orderings: [{ title: "Sort order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "levelLabel", media: "image" } },
});

export const scheduleSlot = defineType({
  name: "scheduleSlot",
  title: "Schedule slot",
  type: "document",
  icon: ClockIcon,
  fields: [
    defineField({ name: "danceClass", title: "Class", type: "reference", to: [{ type: "danceClass" }], validation: (r) => r.required() }),
    defineField({
      name: "weekday",
      type: "number",
      options: {
        list: [
          { title: "Monday", value: 1 },
          { title: "Tuesday", value: 2 },
          { title: "Wednesday", value: 3 },
          { title: "Thursday", value: 4 },
          { title: "Friday", value: 5 },
          { title: "Saturday", value: 6 },
          { title: "Sunday", value: 7 },
        ],
      },
      initialValue: 5,
      validation: (r) => r.required(),
    }),
    defineField({ name: "start", type: "string", description: "24h, e.g. 18:00", validation: (r) => r.required().custom(timeRule) }),
    defineField({ name: "end", type: "string", description: "24h, e.g. 19:00", validation: (r) => r.required().custom(timeRule) }),
    defineField({ name: "active", type: "boolean", initialValue: true, description: "Switch off to hide this slot without deleting it." }),
  ],
  orderings: [{ title: "Day and time", name: "dayTime", by: [{ field: "weekday", direction: "asc" }, { field: "start", direction: "asc" }] }],
  preview: {
    select: { title: "danceClass.title", start: "start", end: "end", weekday: "weekday", active: "active" },
    prepare({ title, start, end, weekday, active }) {
      const days = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      return { title: title ?? "Class", subtitle: `${days[weekday ?? 0] ?? ""} ${start ?? ""}–${end ?? ""}${active === false ? " · hidden" : ""}` };
    },
  },
});

export const pricePlan = defineType({
  name: "pricePlan",
  title: "Price plan",
  type: "document",
  icon: CreditCardIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().custom(noEmDash) }),
    defineField({
      name: "sku",
      title: "Plan key",
      type: "slug",
      options: { source: "title" },
      description: "Used by checkout and payments. Do not change after launch.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "kind",
      type: "string",
      options: {
        list: [
          { title: "Monthly (renews automatically)", value: "monthly" },
          { title: "Class pass", value: "pass" },
          { title: "Single class", value: "single" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "price", title: "Price (€)", type: "number", validation: (r) => r.required().min(0).precision(2) }),
    defineField({ name: "unitLabel", type: "string", description: 'Shown in price rows, e.g. "Per month", "Per class", "For 5 classes"' }),
    defineField({ name: "unitShort", type: "string", description: 'Shown right after the price, e.g. "/ month". Leave empty for one-off prices.' }),
    defineField({ name: "subtitle", type: "string", description: 'Short line, e.g. "2 classes by choice"', validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "description", type: "text", rows: 2, validation: (r) => r.custom(noEmDash) }),
    defineField({
      name: "classesPerWeek",
      type: "number",
      description: "Monthly plans only. Leave empty for unlimited.",
      hidden: ({ document }) => document?.kind !== "monthly",
    }),
    defineField({ name: "credits", title: "Classes in pass", type: "number", hidden: ({ document }) => document?.kind !== "pass" }),
    defineField({ name: "validityMonths", title: "Valid for (months)", type: "number", hidden: ({ document }) => document?.kind !== "pass" }),
    defineField({ name: "highlight", title: "Highlight this plan", type: "boolean", initialValue: false }),
    defineField({ name: "highlightLabel", type: "string", description: 'Script label, e.g. "best value!"', hidden: ({ document }) => !document?.highlight }),
    defineField({ name: "ctaLabel", title: "Button label", type: "string", description: '"Choose", "Book", "Buy"' }),
    nlField([
      nlText("title"),
      nlText("unitLabel"),
      nlText("unitShort"),
      nlText("subtitle"),
      nlText("description", undefined, 2),
      nlText("highlightLabel"),
      nlText("ctaLabel", "Button label"),
    ]),
    orderField,
  ],
  orderings: [{ title: "Sort order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", price: "price", kind: "kind", highlight: "highlight" },
    prepare({ title, price, kind, highlight }) {
      return { title, subtitle: `€${price ?? "?"} · ${kind ?? ""}${highlight ? " · highlighted" : ""}` };
    },
  },
});

export const eventTypes = EVENT_TYPES.map(({ title, value }) => ({ title, value }));

export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  icon: CalendarIcon,
  description:
    "Events come from the studio Google Calendar. Add one here with the same title and date to give it a photo, price or ticket link, or for an event that is not in Google Calendar.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().custom(noEmDash) }),
    defineField({ name: "slug", type: "slug", options: { source: "title" } }),
    defineField({ name: "type", type: "string", options: { list: eventTypes }, validation: (r) => r.required() }),
    defineField({
      name: "googleEventId",
      title: "Google Calendar event ID",
      type: "string",
      description: "Optional. Only needed when the title here differs from the one in Google Calendar.",
      hidden: ({ value }) => !value,
    }),
    defineField({ name: "start", type: "datetime", options: { timeStep: 15 }, validation: (r) => r.required() }),
    defineField({ name: "end", type: "datetime", options: { timeStep: 15 } }),
    defineField({ name: "host", title: "Guest teacher / host", type: "string" }),
    defineField({ name: "venue", type: "string", initialValue: "Studio" }),
    defineField({ name: "summary", type: "text", rows: 2, description: "Two lines: who it is for and what happens.", validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "price", title: "Ticket price (€)", type: "number", description: "Leave empty for free.", validation: (r) => r.min(0).precision(2) }),
    defineField({ name: "ticketUrl", title: "Ticket or RSVP link", type: "url", validation: (r) => r.uri({ scheme: ["https", "mailto"] }) }),
    defineField({ name: "image", type: "imageWithAlt" }),
    nlField([nlText("title"), nlText("host", "Guest teacher / host"), nlText("venue"), nlText("summary", undefined, 2)]),
  ],
  orderings: [{ title: "Date", name: "start", by: [{ field: "start", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "start", media: "image" } },
});

export const person = defineType({
  name: "person",
  title: "Person",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" } }),
    defineField({ name: "role", type: "string", description: 'e.g. "Founder"' }),
    defineField({ name: "label", type: "string", description: 'Small line above the name, e.g. "Founder · Est. 2026"' }),
    defineField({ name: "portrait", type: "imageWithAlt" }),
    defineField({ name: "bio", type: "paragraphs" }),
    nlField([nlText("role"), nlText("label"), defineField({ name: "bio", type: "paragraphs" })]),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "portrait" } },
});

export const documentTypes = [danceClass, scheduleSlot, pricePlan, event, person];
