// Shared by the Sanity schema (options list) and the site (labels, filters).
export const EVENT_TYPES = [
  { title: "Workshop", value: "workshop", plural: "Workshops" },
  { title: "Showcase", value: "showcase", plural: "Showcases" },
  { title: "Open day", value: "openDay", plural: "Open days" },
  { title: "Community", value: "community", plural: "Community" },
] as const;

export type EventType = (typeof EVENT_TYPES)[number]["value"];

export const eventTypeLabel = (value: string | null | undefined) =>
  EVENT_TYPES.find((t) => t.value === value)?.title ?? "";
