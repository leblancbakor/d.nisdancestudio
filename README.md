# D.NIS Dance Studio

Website for DDS, a dance studio in Leeuwarden, Friesland. Live at [dnisdancestudio.nl](https://www.dnisdancestudio.nl).

Visitors can see the classes and weekly schedule, check the agenda for events and closed dates, book a free trial class and sign up for regular classes. Content is managed in Sanity at `/studio`; bookings, sign-ups and messages are stored in Supabase and shown in a password-protected admin at `/admin`.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · Sanity · Supabase · Mollie · Resend · GSAP + Lenis · Vercel

```bash
npm install
npm run dev        # http://localhost:3000  (Studio at /studio)
npm run build
npm run lint
```

Node 22 or 24 LTS. Copy `.env.example` to `.env.local`; every integration is optional while developing (see "Demo mode").

What changed and when: see [CHANGELOG.md](CHANGELOG.md). Every change gets a line there in the same commit.

## Where things live

| Path | What |
| --- | --- |
| `src/app/(site)` | The website. `template.tsx` runs the scroll animations per page. |
| `src/app/studio` | Embedded Sanity Studio (own root layout). |
| `src/app/agenda.ics` | Calendar feed: weekly classes (minus closed dates) + events. |
| `src/app/api/revalidate` | Sanity publish webhook. |
| `src/app/api/mollie/webhook` | Mollie payment status webhook. |
| `src/lib/content.ts` | The only way pages read CMS content. |
| `src/lib/agenda.ts`, `src/lib/calendar/*` | Google Calendar (iCal) + Sanity events, merged; feed builder. |
| `src/lib/schedule.ts`, `src/lib/booking.ts` | Trial dates: weekly slots, weeks ahead, cut-off, closed dates (Amsterdam time). |
| `src/lib/instagram.ts` | Behold.so feed for the social grid and latest video. |
| `src/server/*` | Server-only: form actions, Supabase, Mollie, email, order logic. |
| `src/sanity/*` | Schema, desk structure, queries, cached fetch. |
| `src/content/seed.ts` | Seed content from the wireframes. `[brackets]` = still to confirm with Dinan. |
| `supabase/migrations` | Database tables. |

## Content: Sanity

Project `jcp0w9dz`, dataset `production`.

1. In sanity.io/manage → API → CORS origins, add `http://localhost:3000` and the production URL (allow credentials).
2. `npx sanity login`, then `npm run seed:import` (fills the dataset, uploads the placeholder photos). **This replaces seeded documents**, so only run it on an empty or throwaway dataset.
   On a dataset you've already edited, use `npm run seed:fill`: it creates missing documents and fills only empty fields (incl. the placeholder photos), never overwriting what's there.
   `npm run seo:fill` fills in the SEO title + description of every page the same way (`npm run seo:fill -- --force` overwrites).
3. Webhook (API → Webhooks): URL `https://<domain>/api/revalidate`, trigger create/update/delete, projection `{_type, _id}`, secret = `SANITY_REVALIDATE_SECRET`. Without it, published changes show within an hour.

Without a project ID the site runs the same GROQ queries on the seed data (groq-js), so it builds offline.

## Classes, trial dates and the agenda

- **Classes and times**: Studio → Classes + Schedule. The trial form offers every class date up to *Site settings → Booking → weeks ahead* (default 4), closes *cut-off hours* before class, and skips *No class on these dates*.
- **Events**: the studio Google Calendar. Set `GOOGLE_CALENDAR_ICAL_URL` to its "Secret address in iCal format". Refreshed every 10 minutes. In the event description Dinan can add lines like `Type: workshop`, `Price: 15`, `Tickets: https://…`, `Teacher: Name`.
- **Photos / prices for an event**: create an Event in Sanity with the same title and date; it merges with the Google one. Events only in Sanity also show.
- **Add to my calendar**: subscribes to `/agenda.ics` (classes + events).

## Bookings and payments

**Studio overview:** `/admin` (password `ADMIN_PASSWORD`) lists trial bookings, sign-ups and contact messages from Supabase and lets the studio update their status. Code: `src/app/(admin)/admin`, auth in `src/server/admin-auth.ts`.

**Until Mollie and Supabase are both configured, payments are paused:** sign-ups, trial bookings and contact messages are handed to the studio inbox by email (Site settings → Booking → notification email, else `STUDIO_EMAIL`, else the social email). Without Resend the visitor sends it from their own email app (pre-filled mailto); with Resend the site sends it. See `src/server/handoff.ts`.

1. **Supabase**: create a project (EU region), run `supabase/migrations/0001_init.sql` in the SQL editor, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server only).
2. **Mollie**: `MOLLIE_API_KEY` (`test_…` first). Enable iDEAL and SEPA Direct Debit in the Mollie dashboard (recurring needs SEPA DD).
   - Monthly plans: customer → first iDEAL payment (creates the mandate) → on success a subscription starting one month later.
   - Pass / single class: one-off iDEAL payment.
   - Webhook: `https://<domain>/api/mollie/webhook` is sent automatically when `NEXT_PUBLIC_SITE_URL` is public. Locally (no webhook) the return page syncs the status with Mollie.
   - Cancelling a monthly plan: in the Mollie dashboard (Customers → subscription → Cancel), until self-service cancel exists.
3. **Resend**: `RESEND_API_KEY` + `EMAIL_FROM` on a verified domain. Notifications go to *Site settings → Booking → notification email* (or `STUDIO_EMAIL`).

**Demo mode**: in development without Supabase/Mollie, forms validate and "succeed" without saving or charging (logged in the terminal). In production without them, forms show a "message us on WhatsApp" notice instead.

## Instagram

Connect the account at behold.so, create a JSON feed, set `BEHOLD_FEED_URL`. The social grid shows the 4 newest posts and the latest-video block the newest video (auto mode). Without it, the photos set in Sanity are shown.

## Deploy (Vercel)

1. Import the repo, framework Next.js.
2. Add every variable from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to the real domain).
3. Add the domain to Sanity CORS, then set up the Sanity webhook.
4. Mollie: switch to the `live_…` key when the studio's Mollie account is approved.

## Motion

Data attributes, see `src/components/motion/Motion.tsx`: `data-reveal`, `data-stagger`, `data-lines`, `data-script`, `data-parallax`, `data-hero`. Lenis smooth scroll on desktop with a mouse/trackpad. Mobile: fades and staggers only. `prefers-reduced-motion`: no animation.

## Before launch (open with Dinan)

- Cancellation and holiday terms (Prices FAQ, Terms page), privacy text review.
- Clean photos (no Instagram overlays), 16:9 + 9:16 hero video/stills, logo SVG, Agrandir Narrow font files.
- WhatsApp group link, contact email, Spotify link.
- Studio Google Calendar iCal address; Behold feed; Mollie, Supabase and Resend accounts in the studio's name.
