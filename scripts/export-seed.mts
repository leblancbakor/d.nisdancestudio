// Writes seed/dataset.ndjson from src/content/seed.ts.
// Placeholder photos in public/media are uploaded as Sanity assets on import.
// Import (replaces the seeded documents):  npm run seed:import
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEED_ROOT, seedDocuments } from "../src/content/seed.ts";

const root = resolve(process.cwd());
const lines = seedDocuments.map((d) => JSON.stringify(d).split(SEED_ROOT).join(root));

mkdirSync("seed", { recursive: true });
writeFileSync("seed/dataset.ndjson", lines.join("\n") + "\n");
console.log(`Wrote ${seedDocuments.length} documents to seed/dataset.ndjson`);
