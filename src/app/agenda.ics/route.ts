import { getAgenda } from "@/lib/agenda";
import { buildIcs } from "@/lib/calendar/ics";
import { getBookingSettings, getClasses, getSiteSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";

// Calendar feed for "Add to my calendar" (Google, Apple, Outlook subscribe to it).
export async function GET() {
  const [settings, classes, { rules }, agenda] = await Promise.all([
    getSiteSettings("en"),
    getClasses("en"),
    getBookingSettings(),
    getAgenda("en"),
  ]);
  const a = settings.address;
  const body = buildIcs({
    name: settings.name,
    host: new URL(siteUrl).host,
    address: [a.street, `${a.postcode} ${a.city}`.trim()].filter(Boolean).join(", "),
    classes,
    closedDates: rules.closedDates,
    events: [...agenda.past.slice(0, 20), ...agenda.upcoming],
    url: siteUrl,
    now: new Date(),
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="dnis-dance-studio.ics"',
      "Cache-Control": "public, max-age=600, s-maxage=600",
    },
  });
}
