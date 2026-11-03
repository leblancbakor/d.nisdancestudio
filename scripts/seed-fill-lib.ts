type Doc = { _id: string; _type: string; [key: string]: unknown };

export type Client = {
  getDocument: (id: string) => Promise<Record<string, unknown> | undefined>;
  create: (doc: Doc) => Promise<void>;
  /** Sets fields (only ever called with fields that are missing or empty). */
  set: (id: string, values: Record<string, unknown>) => Promise<void>;
  /** Uploads a local image file, returns the asset id. */
  upload: (file: string) => Promise<string>;
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isEmpty = (v: unknown): boolean =>
  v === undefined ||
  v === null ||
  v === "" ||
  (Array.isArray(v) && v.length === 0) ||
  // An object counts as empty when it has no content fields, but a reference ({_ref}) is content.
  (isObj(v) && !("_ref" in v) && Object.keys(v).every((k) => k.startsWith("_") || isEmpty(v[k])));

/** Replace seed placeholders ({_sanityAsset: "image@file://…"}) with uploaded asset references. */
async function resolve(value: unknown, client: Client, toPath: (p: string) => string, cache: Map<string, string>): Promise<unknown> {
  if (Array.isArray(value)) return Promise.all(value.map((v) => resolve(v, client, toPath, cache)));
  if (!isObj(value)) return value;
  if (typeof value._sanityAsset === "string") {
    const file = toPath(value._sanityAsset.replace(/^image@file:\/\//, ""));
    if (!cache.has(file)) cache.set(file, await client.upload(file));
    const rest = Object.fromEntries(Object.entries(value).filter(([k]) => k !== "_sanityAsset"));
    return { ...rest, asset: { _type: "reference", _ref: cache.get(file) } };
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) out[k] = await resolve(v, client, toPath, cache);
  return out;
}

/**
 * For each seed document: create it if missing; otherwise fill only empty
 * fields, top level and one level down (e.g. hero.still, booking.closedDates).
 */
export async function fillPlan(docs: Doc[], client: Client, toPath: (p: string) => string) {
  const cache = new Map<string, string>();
  const log: string[] = [];

  for (const doc of docs) {
    const existing = await client.getDocument(doc._id);
    if (!existing) {
      await client.create((await resolve(doc, client, toPath, cache)) as Doc);
      log.push(`created  ${doc._id}`);
      continue;
    }

    const fill: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(doc)) {
      if (key.startsWith("_")) continue;
      const current = existing[key];
      if (isEmpty(current)) {
        fill[key] = value;
      } else if (isObj(current) && isObj(value) && !("_sanityAsset" in value)) {
        for (const [sub, subValue] of Object.entries(value)) {
          if (!sub.startsWith("_") && isEmpty(current[sub])) fill[`${key}.${sub}`] = subValue;
        }
      }
    }
    // An object that exists but is empty would block the dotted paths above: replace it whole.
    for (const key of Object.keys(fill)) {
      const top = key.split(".")[0];
      if (key.includes(".") && isEmpty(existing[top])) delete fill[key];
    }
    if (!Object.keys(fill).length) continue;

    const resolved = (await resolve(fill, client, toPath, cache)) as Record<string, unknown>;
    // `set`, not `setIfMissing`: the latter skips fields that exist but are empty
    // (e.g. ""), and every key here was checked to be missing or empty.
    await client.set(doc._id, resolved);
    log.push(`filled   ${doc._id}: ${Object.keys(fill).join(", ")}`);
  }
  return log;
}
