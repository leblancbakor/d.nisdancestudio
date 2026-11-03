import "server-only";
import type { AgendaEvent } from "../agenda";
import type { DanceClass } from "../content";
import { eventTypeLabel } from "@/content/event-types";
import { firstOnOrAfter } from "../schedule";
import { studioDate } from "../time";

const AMS_TZ = `BEGIN:VTIMEZONE
TZID:Europe/Amsterdam
BEGIN:DAYLIGHT
TZOFFSETFROM:+0100
TZOFFSETTO:+0200
TZNAME:CEST
DTSTART:19700329T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:+0200
TZOFFSETTO:+0100
TZNAME:CET
DTSTART:19701025T030000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE`;

const DAYS = ["", "MO", "TU", "WE", "TH", "FR", "SA", "SU"];

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (c) => `\\${c}`);
const utc = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const local = (ymd: string, hhmm: string) => `${ymd.replace(/-/g, "")}T${hhmm.replace(":", "")}00`;

/** Fold lines at 75 octets (RFC 5545). */
function fold(line: string) {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let i = 0;
  let first = true;
  while (i < bytes.length) {
    let end = Math.min(i + (first ? 75 : 74), bytes.length);
    while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) end--; // don't split UTF-8
    parts.push((first ? "" : " ") + bytes.subarray(i, end).toString("utf8"));
    i = end;
    first = false;
  }
  return parts.join("\r\n");
}

type FeedInput = {
  name: string;
  host: string;
  address: string;
  classes: DanceClass[];
  closedDates: string[];
  events: AgendaEvent[];
  url: string;
  now: Date;
};

/** Subscribable calendar: weekly classes (minus closed dates) + agenda events. */
export function buildIcs({ name, host, address, classes, closedDates, events, url, now }: FeedInput) {
  const stamp = utc(now.toISOString());
  const today = studioDate(now);
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${host}//Agenda//EN`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(name)}`,
    "X-WR-TIMEZONE:Europe/Amsterdam",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
    ...AMS_TZ.split("\n"),
  ];

  for (const c of classes) {
    for (const slot of c.slots) {
      const first = firstOnOrAfter(today, slot.weekday);
      lines.push(
        "BEGIN:VEVENT",
        `UID:class-${c.slug}-${DAYS[slot.weekday]}-${slot.start.replace(":", "")}@${host}`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=Europe/Amsterdam:${local(first, slot.start)}`,
        `DTEND;TZID=Europe/Amsterdam:${local(first, slot.end)}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${DAYS[slot.weekday]}`,
        ...closedDates.filter((d) => d >= first).map((d) => `EXDATE;TZID=Europe/Amsterdam:${local(d, slot.start)}`),
        `SUMMARY:${esc(c.title)}${c.levelLabel ? esc(` (${c.levelLabel})`) : ""}`,
        `LOCATION:${esc(address)}`,
        `URL:${url}/classes#${c.slug}`,
        "END:VEVENT",
      );
    }
  }

  for (const e of events) {
    const desc = [eventTypeLabel(e.type), e.host, e.summary, e.ticketUrl].filter(Boolean).join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id.replace(/[^\w.@#:-]/g, "")}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utc(e.start)}`,
      `DTEND:${utc(e.end ?? new Date(new Date(e.start).getTime() + 2 * 3_600_000).toISOString())}`,
      `SUMMARY:${esc(e.title)}`,
      ...(desc ? [`DESCRIPTION:${esc(desc)}`] : []),
      `LOCATION:${esc(e.venue || address)}`,
      `URL:${url}/agenda#${e.anchor}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
