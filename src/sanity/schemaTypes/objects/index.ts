import { hiddenInDutch, requiredInEnglish } from "../dutch";
import { defineArrayMember, defineField, defineType } from "sanity";

// Internal paths ("/prices", "/classes#free-trial") or full URLs.
const hrefRule = (value: string | undefined) => {
  if (!value) return true;
  return /^(\/|#|https?:\/\/|mailto:|tel:)/.test(value)
    ? true
    : 'Start with "/", "#", "https://", "mailto:" or "tel:"';
};

// Copy rule from the brief: no em dashes anywhere.
export const noEmDash = (value: unknown) => {
  const text = Array.isArray(value) ? value.join(" ") : String(value ?? "");
  return text.includes("—") ? "No em dashes (—) in copy. Use a full stop, comma or colon." : true;
};

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => requiredInEnglish(r).custom(noEmDash) }),
    defineField({ name: "shortLabel", type: "string", description: "Optional shorter label for tight spots (mobile footer)." }),
    defineField({ name: "href", title: "Link to", type: "string", hidden: hiddenInDutch, validation: (r) => requiredInEnglish(r).custom(hrefRule) }),
    defineField({ name: "accent", title: "Light-blue accent", type: "boolean", initialValue: false, hidden: hiddenInDutch }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe the photo for screen readers. Leave empty only for purely decorative images.",
    }),
  ],
});

export const pageHeader = defineType({
  name: "pageHeader",
  title: "Page header",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => requiredInEnglish(r).custom(noEmDash) }),
    defineField({ name: "script", title: "Script line", type: "string", description: "Handwritten accent under the title (Lacquer). Mixed case.", validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "intro", type: "text", rows: 3, validation: (r) => r.custom(noEmDash) }),
  ],
});

export const closing = defineType({
  name: "closing",
  title: "Closing call to action",
  type: "object",
  fields: [
    defineField({ name: "kicker", type: "string", description: 'Small line above, e.g. "Not sure yet?"' }),
    defineField({
      name: "heading",
      type: "text",
      rows: 2,
      description: "The loudest line on the page (Anton). Press Enter where the desktop line should break.",
      validation: (r) => requiredInEnglish(r).custom(noEmDash),
    }),
    defineField({ name: "primary", title: "Primary button", type: "link" }),
    defineField({ name: "secondary", title: "Secondary link", type: "link" }),
  ],
});

export const feature = defineType({
  name: "feature",
  title: "Feature",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => requiredInEnglish(r).custom(noEmDash) }),
    defineField({ name: "body", type: "text", rows: 3, validation: (r) => r.custom(noEmDash) }),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional background photo (Opportunities tiles)." }),
    defineField({ name: "highlight", title: "Brand-blue tile", type: "boolean", initialValue: false }),
  ],
  preview: { select: { title: "title", subtitle: "body", media: "image" } },
});

export const paragraphs = defineType({
  name: "paragraphs",
  title: "Paragraphs",
  type: "array",
  description: "Tip: **double stars** around words make them bold white. Enter starts a new line; an empty line adds extra space.",
  of: [defineArrayMember({ type: "text", rows: 3 })],
  validation: (r) => r.custom(noEmDash),
});

export const objectTypes = [link, imageWithAlt, pageHeader, closing, feature, paragraphs];
