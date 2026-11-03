import type { MetadataRoute } from "next";

// Search engines stay out until launch: set ALLOW_INDEXING=true on the live domain.
export default function robots(): MetadataRoute.Robots {
  if (process.env.ALLOW_INDEXING !== "true") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return { rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/checkout", "/api"] } };
}
