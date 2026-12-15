import { evaluate, parse } from "groq-js";
import { cacheLife, cacheTag } from "next/cache";
import { seedDocuments } from "@/content/seed";
import { client } from "./client";
import { withDutch } from "@/i18n/translate";

const seedDataset = withDutch(seedDocuments as Record<string, unknown>[]);

type FetchArgs = {
  query: string;
  params?: Record<string, unknown>;
  /** Cache tags; the publish webhook revalidates by document _type. */
  tags: string[];
};

/**
 * Cached GROQ fetch. With a Sanity project configured it queries Content
 * Lake; without one it runs the same query on the seed dataset, so pages
 * and queries are exercised identically in both modes.
 */
export async function sanityFetch<T>({ query, params = {}, tags }: FetchArgs): Promise<T> {
  "use cache";
  cacheTag("sanity", ...tags);
  if (process.env.NODE_ENV === "development") {
    // Local editing: refresh after 1s (stale-while-revalidate, so an edit
    // shows on the second reload). Keep stale >= 300s and expire >= 300s:
    // shorter lifetimes drop the data out of the prerendered shell and
    // Next reports a blocking route.
    cacheLife({ stale: 300, revalidate: 1, expire: 3600 });
  } else {
    // Safety net if the webhook is not set up; publishes revalidate sooner.
    cacheLife("hours");
  }

  if (client) {
    return client.fetch<T>(query, params);
  }
  const result = await evaluate(parse(query, { params }), { dataset: seedDataset, params });
  return (await result.get()) as T;
}
