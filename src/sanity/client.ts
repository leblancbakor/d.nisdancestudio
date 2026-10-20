import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

// No CDN: freshness comes from Next's cache + the publish webhook, and the
// webhook handler waits for Content Lake consistency before revalidating.
export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
      perspective: "published",
      token: process.env.SANITY_API_READ_TOKEN || undefined,
    })
  : null;
