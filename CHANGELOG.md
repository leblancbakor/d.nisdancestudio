# Changelog

Every change to the site, newest first. The full detail of each change is in the
[commit history](https://github.com/leblancbakor/d.nisdancestudio/commits/main).

## 2026-12-16

- **Sanity, Dutch copies:** "Link to" and "Light-blue accent" are hidden on Dutch copies (links always come from the English page), and required fields in buttons, cards and lists no longer show red there; an empty Dutch field just shows the English text.

## 2026-12-15

- **Form animations:** dropdowns fade and slide open/closed, the chosen tick pops in; class picking is now tappable rows with an animated tick; trial/regular choice cards press in and the chosen form eases in; the parent or guardian block eases in. Off with reduced motion.
- **Loading skeletons:** Spotify players show a grey placeholder shaped like the player (with a soft light sweep) and cross-fade into the real player once it's loaded; Instagram and TikTok images on the home page fade in over the same placeholder. Still placeholder with reduced motion.
- **Forms:** what people type (name, email, messages) shows as typed instead of in capitals, so they can check their spelling; labels and placeholders stay in capitals.
- **New dropdowns (concept A):** class, date, plan and "What for?" use our own styled dropdown. Dates show spots left (highlighted at 3 or fewer), and full dates and closed days (with their note, e.g. "Christmas break") stay visible but can't be picked. Spots come from Site settings → Booking → trial spots per class; without a limit no numbers show.
- **Date of birth instead of age buttons:** trial and sign-up forms ask everyone's date of birth. Under 18 (on the day of signing up) opens the parent or guardian fields; the server checks the age again. Saved in Supabase (run `supabase/migrations/0006_dob.sql`), shown in the studio email and in the admin ("Born 20 Jun 2011 · 15"). If a newer column is missing in the database, only that column is skipped, so the rest still saves.
- **About, founder bio:** two text columns on desktop (photo column slightly narrower); tablets and phones unchanged. Intro text stays one column.
- **Design log:** new `DESIGN-LOG.md` with every visual change and the concepts behind it (screenshots in `docs/design/`), starting with what we still had from earlier rounds. New concepts and design changes get an entry there too.
- **Dutch version, live:** the whole site in Dutch under `/nl` (`/nl/classes`, …); English stays at the plain addresses.
  - **Switch:** "EN / NL" in the header goes to the same page in the other language and remembers the choice.
  - **Suggestion bar:** visitors whose browser is set to Dutch get a one-time bar on English pages ("Deze site is ook in het Nederlands"). It never redirects by itself.
  - **Content:** Sanity → **Nederlands (Dutch site)** holds a Dutch copy of Site settings and every page; classes, prices, events and people get a **Nederlands (Dutch)** box. Only text is taken from the Dutch side; photos, links and settings come from English, and empty Dutch fields show the English text. `npm run nl:fill` writes the first Dutch translation into Sanity.
  - **Fixed texts:** form labels, errors, visitor emails, dates and prices are in Dutch on `/nl`. Studio emails stay English with "Language: Dutch".
  - **Google:** every page has hreflang links to its other language, the sitemap lists both, and `<html lang>` is set per page.
  - **Favicon:** moved to the app root so its address stays `/icon.png`.
  - **Date of birth, dropdowns and the two-column founder bio** from main are in Dutch too ("Geboortedatum", "nog 2 plekken", "Geen les · Kerstvakantie").
- **SEO, alt texts:** every image now has alt text. The alt filled in Sanity wins; when it's empty the site uses a descriptive default (e.g. "K-pop dance class at D.NIS Dance Studio in Leeuwarden"). Class cards, Instagram and TikTok thumbnails, opportunity and Book us tiles, the logo and the menu background no longer have empty alts.
- **SEO, home h1:** reads "D.NIS Dance Studio · Dance classes in Leeuwarden" (was "D.NISDANCESTUDIO", the logo lines without spaces). Looks the same on screen.
- **Under 18 sign-ups:** trial and sign-up forms ask for age. Under 18 opens fields for the parent or legal guardian (name, email, phone) and a permission box; all required. Saved in Supabase (run `supabase/migrations/0005_guardians.sql`), included in the studio email, and the guardian gets their own confirmation. Admin: new **Under 18** tab with each minor and their guardian, plus an "Under 18" tag in Trial classes and Sign-ups.
- **Contact page:** YouTube removed.
- **Spotify players live on main:** only one player plays at a time. Starting a playlist pauses any other player on the page (Spotify iFrame API). Players load when they come near the screen; if Spotify's script is blocked, a plain player still shows.
- **README:** intro describing the site, link to the live site and the stack.

## 2026-12-14

- **Spotify players (concept, branch `spotify-embed`):** Community page gets a "What we dance to" section with Spotify's own player (Community → Music (Spotify) → Spotify link). Each class can have its own playlist (Classes → Class playlist), shown as a compact player under the class text. Empty link means nothing shows.
- **KvK number in the footer:** new field Site settings → Contact → KvK number (8 digits), shown as "KvK 99845539" under the legal links in the footer, on desktop and mobile. It's also given to Google in the studio's business details.

## 2026-12-07

- **Menu:** the social links at the bottom of the full-screen menu now show Spotify instead of YouTube. The link comes from Site settings → Social → Spotify, and it stays hidden until that field is filled in.

## 2026-12-05

- **Hero edge: long fade instead of blur.** The bottom half of the hero now fades straight into the page background (concept A), with no blur. It's lighter on phones.
- **Hero blends into the page:** the bottom of the homepage video/photo now fades into the page background and goes softly out of focus (concept B), so there's no hard line where the hero ends. The blur is lighter on phones.
- **One sign-up area on the Classes page:** instead of two forms side by side, visitors pick one of two choice cards, **Trial class · Free** or **Regular classes · From €12**, and see only that form. The card text comes from the form text in Sanity (Classes page → Trial form / Regular form). On desktop, the class times are listed next to the form. Links still land on the right form: "Free trial" links open the trial form, and plan buttons on the Prices page open the regular form with that plan selected.

## 2026-12-04

- **Link labels in the visitor stats:** links with `?utm_source=` (or `?ref=`) count under that source in `/admin` → Visitors. This works even from apps that don't say where a visitor came from. Known labels are grouped: `instagram`/`ig`, `tiktok`/`tt`, `whatsapp`/`wa`, `qr`/`flyer`, `gbp`/`maps` (Google Business), `newsletter`/`email`.
- **Privacy page:** `npm run privacy:add` adds a "Newsletter" and a "Visitor statistics" section to the live Privacy page in Sanity (before "Cookies"), without touching the rest. The starter text now also mentions the phone number and newsletter choice.
- **Visitor stats:**
  - **Vercel Web Analytics** is switched on (view it in Vercel → Analytics).
  - **Own visitor stats in `/admin` → Visitors:** visitors per day, page views, top pages, where visitors came from (Google, Instagram, TikTok…), device and country, over 7, 30 or 90 days. Cookieless and without storing IP addresses (a daily-changing anonymous hash), so no cookie banner is needed. Needs `supabase/migrations/0004_page_views.sql`.
- **Trial class limit:** new setting under Site settings → Booking → "Max trial bookings per class". When a class is full on a date, that date disappears from the free trial form (and a late booking for it is refused). Leave empty for no limit.
- **Menu fits every screen:** the full-screen menu links now scale with the screen height, so all links and the bottom bar fit on laptop screens, and the menu can be scrolled if a screen is very short (scrolling inside the menu was blocked before).
- **Fix:** "What we stand for" next to "Join the community" on the homepage now lines up with the button.
- **Fix: deploy failed on the Agenda page.** The "No classes" box and the announcement bar read today's date while the page was being prebuilt, which this version of Next.js doesn't allow. Today's date now comes from a small cached helper (`src/lib/today.ts`, refreshed every 10 minutes). Tested with a full production build with both features switched on.
- **No-class days on the agenda:** the dates under Site settings → Booking → No class on these dates now show on the Agenda page in a "No classes" box. Dates in a row with the same note are merged into one period, e.g. "Christmas break: Fri 18 December to Fri 1 January". Past dates drop off by themselves.
- **No more WhatsApp confirmation promise:** removed "we'll confirm by WhatsApp" from the trial confirmation email and from the starter text. The live text is in Sanity: Classes page → Trial form.
- **Newsletter tick box:** now says "DDS newsletter" instead of "D.NIS newsletter".
- **Phone number required, newsletter opt-in:** the free trial and sign-up forms now both require email and phone (WhatsApp). Both have an unticked "Keep me posted" box for the newsletter.
  - **In `/admin`:** sign-ups show the phone number, people who ticked the box get a Newsletter tag, and a new **Newsletter** tab lists everyone who opted in (one row per email) with a "Copy all emails" button.
  - **Database:** needs `supabase/migrations/0003_phone_newsletter.sql`. Until it's run, sign-ups are still saved, just without the new fields.
- **Archive in `/admin`:** handled sign-ups and messages (including Book us requests) can be archived, so they leave the list without being deleted, and "Show archived" brings them back with a Restore button. Needs `supabase/migrations/0002_archive.sql` run once in Supabase; until then `/admin` works as before and shows a reminder.
- **Book us:** removed the budget question from the request form and the YouTube link from the contact block.
- **Announcement bar:** a light-blue bar at the top of every page for news like a holiday break, switched on in Sanity (Site settings → Announcement) with optional link and show-from / show-until dates, after which it disappears by itself. Page content moves down to make room.
- **New page: Book us (`/book-us`).** For festivals, organisers, schools and companies. Everything on it is editable in Sanity (Pages → Book us).
  - **What we do:** performances and showcases, workshops (at the studio or on location), schools and youth, company events and team building, choreography, judging and guest classes.
  - **How it works:** three steps, from request to show.
  - **Request form:** what for, when, where (our studio or their location), group size, budget and a message. Requests go to the booking email (or the studio inbox) and are saved in Supabase, showing under Messages in `/admin`.
  - **Contact block:** booking email, WhatsApp, socials and the studio address, plus an optional press kit PDF download.
  - **Good to know:** FAQ on travel, lead time, costs, what we need, and audiences.
  - **For Google:** in the sitemap, with SEO text from `npm run seo:fill`, and each service described to Google as a service offered by the studio.
- **No page scrollbar:** the browser's scrollbar is hidden on every page; scrolling works as before.
- **Favicon for Google:** the site icon is now 192×192 instead of 512×512. Google only shows favicons whose size is a multiple of 48 px.
- **Brand searches:** Google is told the site's name and its other names (DDS, DDS Leeuwarden, D.NIS, DNIS Dance Studio, dnisdancestudio), so searches for those match the site and the result shows "D.NIS Dance Studio" as its name.
- **Sign-ups page for Dinan at `/admin`:** password protected (`ADMIN_PASSWORD` in Vercel), works on a phone, hidden from search engines. Three tabs:
  - **Trial classes:** upcoming bookings grouped by date, with buttons for Came, No-show and Cancelled.
  - **Sign-ups:** plan, price, classes and sign-up time, with buttons to mark as paid, active, stopped or cancelled.
  - **Messages:** contact messages, with a reply link.

## 2026-12-03

- **Favicon and app icon:** the full stacked D.NIS DANCE STUDIO logo on brand blue, for the browser tab and the iPhone home-screen icon. `/favicon.ico` now actually serves (it 404'd from inside the route group).
- **Plan sign-ups saved in Supabase:** while payments are paused, every plan sign-up is also stored in `orders` (status `open`, no Mollie IDs) with the date and time, so there's a record even if payment never happens or the email gets lost. Dinan can set the status to `paid` or `active` in the Table Editor once paid.
- **Security update:** Next.js 16.4.2 → 16.5.0, which fixes a published security vulnerability. Tested: build, every page and route, sticky nav and back-to-top, all three forms, Studio.
- **Ready for Supabase:**
  - **Nothing goes unseen:** trial bookings and contact messages are saved in the database once it's connected. Until Resend is also set up, the visitor still sends the email to Dinan from their own email app, so no sign-up sits unseen in the database.
  - **Daily keep-alive:** a check (Vercel cron, `/api/cron/keepalive`) stops Supabase's free plan from pausing the database after a quiet week.
- **Online payments paused: sign-ups go to Dinan by email.** Until Mollie (payments) and Supabase (database) are both set up, the sign-up form on Classes no longer asks for payment. The visitor fills in their details, and their email app opens with a ready-made email to the studio (plan, price, classes, name, email). If no email app opens, the address and text are shown to copy. Dinan replies with the payment details. The free trial form and the contact form work the same way while there's no database. Once Resend (email) is set up, the site sends these emails itself, plus a confirmation to the visitor, and nobody has to press send. When Mollie and Supabase are connected, online payment switches back on automatically.
- **Friesland in SEO:** page descriptions mention "Leeuwarden, Friesland", and Google's business details include Friesland as region and service area. Apply to Sanity with `npm run seo:fill -- --force`.
- **Search and sharing:** every page now has its own canonical address and a proper share preview (title, description and a 1200×630 image) for Google, WhatsApp, Instagram and others. The image is the one set in Site settings → SEO, or the hero photo.
- **Homepage title in Google:** "D.NIS Dance Studio | Dance classes in Leeuwarden" by default; change it in Home page → SEO title.
- **`npm run seo:fill`:** fills in the SEO title and description of every page in Sanity (only empty fields; `-- --force` overwrites).
- **Structured data:** the studio is described to Google as a local business with its address and social profiles, and upcoming agenda items as events, so they can show up as event results.

## 2026-11-30

- **Navigation bar is sticky again, but stays out of the way:** it slides up while scrolling down and comes back as soon as you scroll up, with a dark blurred background once you're off the top of the page.
- **Back-to-top button:** a round arrow button appears bottom right after scrolling about a screen down, on every page. It scrolls smoothly back up (instantly for visitors who turned off motion).
- **No accidental text selection:** the page no longer turns blue when you drag or tap while scrolling. Form fields and contact details can still be selected and copied.

## 2026-11-23

- **Logo line spacing:** a new setting in Sanity (Site settings → Brand) for the space between the logo lines.
- **TikTok row:** in the social section on the homepage, with up to 4 TikTok videos pasted in Sanity (Home page → TikTok videos).
- **Instagram feed:** the feed link from Behold now also works when pasted with quotes, without `https://`, or as just the feed ID.
- **Sitemap:** added `sitemap.xml` for Google Search Console, linked from `robots.txt`.
- **Text formatting in Sanity:** `**double stars**` make words bold white; Enter starts a new line; an empty line adds extra space.

## 2026-11-03

- **Search engines:** kept out until `ALLOW_INDEXING=true` is set on the live domain.
- **Header:** scrolls away with the page (replaced on 2026-11-30 by the sticky bar that hides while scrolling down).
- **Hover video per class:** an optional short video that plays when someone hovers over a class.
- **Hero darkness:** a darkness setting for the hero video, using a black layer instead of a filter so playback stays smooth.
- **Images:** load straight from Sanity's CDN.
- **`seed:fill`:** fills in missing content without overwriting edits.
- **Scroll animations:** fixed errors caused by the scroll animations.
- **Latest-video section:** removed.
- **Logo:** uses the uploaded SVG from Site settings when there is one.
- **Inner pages:** Classes, Prices, Agenda, About, Community, Contact, Privacy, Terms.
- **Booking and payments:**
  - Trial-class booking.
  - Subscriptions and class passes through Mollie (iDEAL).
  - Contact form.
- **Agenda:** from Google Calendar plus Sanity, with a calendar subscribe link.
- **Instagram grid:** through Behold.
- **Motion:** scroll animations and smooth scrolling.

## 2026-10-20

- **Project setup:** Next.js, Tailwind design tokens, self-hosted fonts, navigation, menu, footer.
- **Sanity:** content schema, embedded Studio at `/studio`, seed content, revalidate webhook.
- **Homepage:** every section editable in the CMS.
- **Copy:** "First class is free."
