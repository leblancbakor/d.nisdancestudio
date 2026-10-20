// Sanity connection settings. Fill these in .env.local (see .env.example).
// While NEXT_PUBLIC_SANITY_PROJECT_ID is empty the site renders from the
// seed content in src/content/fallback.ts, so the build never breaks.

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-10-01";

export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);
