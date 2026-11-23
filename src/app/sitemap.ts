import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const pages = ["", "/classes", "/prices", "/agenda", "/about", "/community", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/agenda" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
