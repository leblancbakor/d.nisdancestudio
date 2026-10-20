# D.NIS Dance Studio site

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind v4. GSAP and Lenis are installed for the motion pass.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Layout

- `src/app/globals.css`: brand tokens (`@theme`) and type classes (`t-display`, `t-loud`, `t-script`, `t-label`, `btn-primary`, `link-underline`).
- `src/lib/fonts.ts`: self-hosted fonts in `src/fonts`. Archivo Narrow stands in for Agrandir Narrow; swap the file, keep `--font-narrow`.
- `src/lib/content.ts`: the only content entry point (`getSiteSettings`, `getClasses`, `getSchedule`, `getPricePlans`, `getStudioEvents`, `getPage`). Components never touch raw CMS data.
- `src/sanity`: schema, Studio desk structure, GROQ queries, client and the cached `sanityFetch`.
- `src/content/seed.ts`: seed dataset from the wireframe copy. Text in [brackets] still needs Dinan's confirmation.
- `src/components/layout`: header (transparent, blurred backdrop past the hero), burger (morphs to X), full-screen menu overlay, footer.
- Inner pages are stubs (`PageStub`) until build step 4.

## Sanity

Studio is embedded at `/studio`. Without a project ID the site runs the same GROQ queries on the seed dataset (via groq-js), so everything builds and renders before Sanity is set up.

1. Create a project at sanity.io/manage, dataset `production`.
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SANITY_PROJECT_ID` (and the same vars on Vercel).
3. In the project's API settings, add CORS origins `http://localhost:3000` and the production domain, with credentials allowed.
4. `npx sanity login`, then `NEXT_PUBLIC_SANITY_PROJECT_ID=<id> npm run seed:import` to fill the dataset with the seed content.
5. Add a webhook (API → Webhooks): URL `https://<domain>/api/revalidate`, trigger on create/update/delete, projection `{_type, _id}`, secret = `SANITY_REVALIDATE_SECRET`. Publishing then refreshes the site immediately; without it, content refreshes hourly.

Singletons (site settings and the seven pages) can be edited and published but not duplicated or deleted. Copy fields reject em dashes.

## Placeholders

- `public/media/hero-still.jpg` is the low-res wireframe test still (1318×518). Replace with the 16:9 and 9:16 hero masters.
