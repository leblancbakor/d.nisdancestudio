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
- `src/lib/content.ts`: `getSiteSettings()`, the only content entry point (`"use cache"`, tag `site-settings`). Seed data is in `src/content/fallback.ts` until Sanity is wired up.
- `src/components/layout`: header (transparent, blurred backdrop past the hero), burger (morphs to X), full-screen menu overlay, footer.
- Inner pages are stubs (`PageStub`) until build step 4.

## Placeholders

- `public/media/hero-still.jpg` is the low-res wireframe test still (1318×518). Replace with the 16:9 and 9:16 hero masters.
