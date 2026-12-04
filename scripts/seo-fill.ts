// Fills in the SEO title + description of every page in Sanity.
//   - only empty fields are filled; add --force to overwrite existing ones
//   - if a page has unpublished changes (a draft), the draft gets them too,
//     so publishing it later doesn't undo this
//
// Run:  npm run seo:fill            (uses your `sanity login`)
//       npm run seo:fill -- --force
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-10-01" });
const force = process.argv.includes("--force");

// Inner-page titles get " | D.NIS Dance Studio" added by the site, so keep them short.
// Descriptions: max 160 characters (Sanity's limit; Google cuts off around there too).
const SEO: Record<string, { seoTitle?: string; seoDescription: string }> = {
  siteSettings: {
    seoDescription:
      "Dance studio in Leeuwarden, Friesland. K-pop, Urban and Foundations classes every Friday for beginners and experienced dancers. Your first class is free.",
  },
  homePage: {
    seoTitle: "D.NIS Dance Studio | Dance Classes in Leeuwarden",
    seoDescription:
      "Dance studio in Leeuwarden, Friesland by Dinan Seerden. K-pop, Urban and Foundations classes every Friday. Dansles voor beginners en gevorderden.",
  },
  classesPage: {
    seoTitle: "Dance Classes Leeuwarden: K-pop & Urban",
    seoDescription:
      "K-pop, Urban and Foundations dance classes in Leeuwarden, Friesland. Every Friday, for beginners and experienced dancers. Book your free trial class.",
  },
  pricesPage: {
    seoTitle: "Prices & Memberships",
    seoDescription:
      "Prices for dance classes in Leeuwarden, Friesland: monthly memberships, class passes and single classes. Pay with iDEAL. Your first class is free.",
  },
  agendaPage: {
    seoTitle: "Agenda: Workshops & Events",
    seoDescription:
      "Upcoming dance workshops, events and guest classes at D.NIS Dance Studio in Leeuwarden, Friesland. Add the agenda to your own calendar.",
  },
  aboutPage: {
    seoTitle: "About Dinan Seerden & the Studio",
    seoDescription:
      "D.NIS Dance Studio in Leeuwarden, Friesland was founded in 2026 by dancer Dinan Seerden. A studio that focuses on your growth, confidence and own style.",
  },
  communityPage: {
    seoTitle: "Dance Community in the North of NL",
    seoDescription:
      "Join our community group chat for dancers in Friesland and across the north of the Netherlands. Share events, auditions and workshops, meet dancers.",
  },
  contactPage: {
    seoTitle: "Contact",
    seoDescription:
      "Questions about dance classes in Leeuwarden, Friesland? Get in touch with D.NIS Dance Studio by message, email or WhatsApp. We'll get back to you soon.",
  },
  bookUsPage: {
    seoTitle: "Book Us: Dance Shows & Workshops",
    seoDescription:
      "Book D.NIS Dance Studio (DDS) from Leeuwarden, Friesland for festivals, showcases, school and company workshops, choreography and judging.",
  },
  privacyPage: {
    seoTitle: "Privacy Policy",
    seoDescription: "How D.NIS Dance Studio handles your personal data when you book a class, buy a membership or contact us.",
  },
  termsPage: {
    seoTitle: "Terms & Conditions",
    seoDescription: "Terms and conditions for classes, memberships, class passes and payments at D.NIS Dance Studio in Leeuwarden.",
  },
};

const empty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

async function main() {
  const log: string[] = [];
  for (const [id, values] of Object.entries(SEO)) {
    for (const docId of [id, `drafts.${id}`]) {
      const doc = await client.getDocument(docId);
      if (!doc) {
        if (docId === id) log.push(`skip ${id}: not in the dataset (run npm run seed:fill first)`);
        continue;
      }
      const patch = Object.fromEntries(Object.entries(values).filter(([k]) => force || empty(doc[k])));
      if (!Object.keys(patch).length) {
        log.push(`keep ${docId}: already filled in`);
        continue;
      }
      await client.patch(docId).set(patch).commit();
      log.push(`set  ${docId}: ${Object.keys(patch).join(", ")}`);
    }
  }
  console.log(log.join("\n"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
