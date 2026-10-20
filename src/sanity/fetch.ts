import { evaluate, parse } from "groq-js";
import { cacheLife, cacheTag } from "next/cache";
import { seedDocuments } from "@/content/seed";
import { client } from "./client";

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
  // Safety net if the webhook is not set up yet; publishes revalidate sooner.
  if (process.env.NODE_ENV === "development") cacheLife("seconds");
  else cacheLife("hours");

  if (client) {
    return client.fetch<T>(query, params);
  }
  const result = await evaluate(parse(query, { params }), { dataset: seedDocuments, params });
  return (await result.get()) as T;
}
