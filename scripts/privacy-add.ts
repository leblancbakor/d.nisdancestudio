// Adds the newsletter and visitor-statistics sections to the Privacy page in
// Sanity, just before "Cookies" (or at the end). Leaves every other section
// as it is, and skips a section whose title is already there, so running it
// twice is safe. Also sets "Last updated" to today.
//
// Run:  npm run privacy:add
import { randomUUID } from "node:crypto";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-10-01" });

const NEW = [
  {
    title: "Newsletter",
    body:
      "If you tick the newsletter box when you book a trial class or sign up, we use your name and email address to send you the DDS newsletter with new classes, workshops and events. You can unsubscribe at any time by replying to a newsletter or emailing us, and we'll remove you from the list.",
  },
  {
    title: "Visitor statistics",
    body:
      "We count visits to this website anonymously, to see which pages are read and how people find us: the page, the website you came from, your device type (phone, tablet or computer) and your country. We do this without cookies and without storing your IP address; visitors can't be identified or followed from day to day. We also use Vercel Web Analytics, which works the same way, without cookies.",
  },
];

type Section = { _key: string; _type: "feature"; title?: string; body?: string };

async function main() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());
  for (const id of ["privacyPage", "drafts.privacyPage"]) {
    const doc = await client.getDocument<{ sections?: Section[] }>(id);
    if (!doc) {
      if (id === "privacyPage") console.log("skip: no Privacy page in Sanity yet (run npm run seed:fill first)");
      continue;
    }
    const sections = [...(doc.sections ?? [])];
    const has = (t: string) => sections.some((s) => (s.title ?? "").trim().toLowerCase() === t.toLowerCase());
    const add = NEW.filter((n) => !has(n.title)).map((n) => ({ _key: randomUUID().slice(0, 12), _type: "feature" as const, ...n }));
    if (!add.length) {
      console.log(`keep ${id}: both sections already there`);
      continue;
    }
    const at = sections.findIndex((s) => (s.title ?? "").trim().toLowerCase() === "cookies");
    sections.splice(at === -1 ? sections.length : at, 0, ...add);
    await client.patch(id).set({ sections, updated: today }).commit();
    console.log(`set  ${id}: added ${add.map((a) => a.title).join(", ")}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
