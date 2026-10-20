// Shared by the Sanity schema (options list) and the site (labels).
export const EVENT_TYPES = [
  { title: "Workshop", value: "workshop" },
  { title: "Showcase", value: "showcase" },
  { title: "Open day", value: "openDay" },
  { title: "Community", value: "community" },
] as const;

export const eventTypeLabel = (value: string) =>
  EVENT_TYPES.find((t) => t.value === value)?.title ?? "";
