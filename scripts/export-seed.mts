// Writes seed/dataset.ndjson from src/content/seed.ts.
// Import into a fresh dataset:  npx sanity dataset import seed/dataset.ndjson production --replace
import { mkdirSync, writeFileSync } from "node:fs";
import { seedDocuments } from "../src/content/seed.ts";

mkdirSync("seed", { recursive: true });
writeFileSync("seed/dataset.ndjson", seedDocuments.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${seedDocuments.length} documents to seed/dataset.ndjson`);
