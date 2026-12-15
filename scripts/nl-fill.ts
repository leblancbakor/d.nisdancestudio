// Writes the Dutch text into Sanity, for the Dutch site (/nl).
//   - Pages and Site settings get a Dutch copy ("homePage-nl", …), shown in
//     the Studio under "Nederlands (Dutch site)".
//   - Classes, prices, events and people get their "Nederlands (Dutch)" fields.
//   - Only empty Dutch fields are filled, so edits made in the Studio are kept.
//     Add --force to overwrite them with the translations below.
//   - Texts it has no translation for are listed in nl-missing.json: send
//     that file to whoever maintains src/i18n/nl.ts, then run this again.
//
// Run:  npm run nl:fill            (uses your `sanity login`)
//       npm run nl:fill -- --force
import { writeFileSync } from "node:fs";
import { getCliClient } from "sanity/cli";
import { dutchCopy, dutchFields, fillEmpty } from "../src/i18n/translate";

const client = getCliClient({ apiVersion: "2026-10-01" });
const force = process.argv.includes("--force");

const SINGLETONS = ["siteSettings", "homePage", "aboutPage", "classesPage", "pricesPage", "agendaPage", "communityPage", "contactPage", "bookUsPage", "privacyPage", "termsPage"];
const COLLECTIONS = ["danceClass", "pricePlan", "event", "person"];

type Doc = Record<string, unknown> & { _id: string; _type: string };

async function main() {
  const missing = new Set<string>();
  const docs = await client.fetch<Doc[]>(`*[(_id in $ids) || (_type in $types && !(_id in path("drafts.**")))]`, {
    ids: SINGLETONS,
    types: COLLECTIONS,
  });
  const existing = new Set(await client.fetch<string[]>(`*[_id in $ids]._id`, { ids: SINGLETONS.map((id) => `${id}-nl`) }));

  const tx = client.transaction();
  let writes = 0;

  for (const doc of docs) {
    if (SINGLETONS.includes(doc._id)) {
      const copy = dutchCopy(doc, missing);
      if (!copy) continue;
      if (existing.has(copy._id as string) && !force) {
        // Fill only what's still empty, at any depth, in the published Dutch
        // copy and in an unpublished draft of it; text already there is kept.
        for (const id of [copy._id as string, `drafts.${copy._id}`]) {
          const current = await client.getDocument<Doc>(id);
          if (!current) continue;
          tx.createOrReplace({ ...(fillEmpty(current, copy) as Doc), _id: id });
        }
      } else {
        tx.createOrReplace(copy as Doc);
      }
      writes++;
      console.log(`  ${doc._id}-nl`);
    } else {
      const nl = dutchFields(doc, missing);
      if (!nl) continue;
      for (const id of [doc._id, `drafts.${doc._id}`]) {
        const current = id === doc._id ? doc : await client.getDocument<Doc>(id);
        if (!current) continue;
        tx.patch(id, (p) => p.set({ nl: force ? nl : fillEmpty(current.nl, nl) }));
      }
      writes++;
      console.log(`  ${doc._type}: ${String(doc.title ?? doc.name ?? doc._id)}`);
    }
  }

  if (writes) await tx.commit();
  writeFileSync("nl-missing.json", JSON.stringify([...missing], null, 2));
  console.log(`\nDone: ${writes} documents. ${missing.size} texts without a translation${missing.size ? " (see nl-missing.json)" : ""}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
