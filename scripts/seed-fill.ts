// Adds what's missing from the seed to the live Sanity dataset WITHOUT
// overwriting anything that's already there (unlike `npm run seed:import`).
//   - documents that don't exist yet are created (e.g. Privacy, Terms)
//   - fields that are empty get the seed value, incl. the placeholder photos
//   - fields that already have a value are left alone
//
// Run:  npm run seed:fill        (uses your `sanity login`)
import { createReadStream } from "node:fs";
import { basename } from "node:path";
import { getCliClient } from "sanity/cli";
import { SEED_ROOT, seedDocuments } from "../src/content/seed";
import { fillPlan, type Client } from "./seed-fill-lib";

const client = getCliClient({ apiVersion: "2026-10-01" });
const root = process.cwd();

const api: Client = {
  getDocument: (id) => client.getDocument(id),
  create: (doc) => client.create(doc).then(() => undefined),
  set: (id, values) => client.patch(id).set(values).commit().then(() => undefined),
  upload: async (file) => (await client.assets.upload("image", createReadStream(file), { filename: basename(file) }))._id,
};

fillPlan(seedDocuments, api, (p) => p.split(SEED_ROOT).join(root))
  .then((log) => console.log(log.length ? log.join("\n") : "Nothing missing: the dataset already has everything from the seed."))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
