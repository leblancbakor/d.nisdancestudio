# Design log

How the look and feel of dnisdancestudio.nl changes over time. Each entry has
the concepts we compared, what we picked and why, with screenshots in
[`docs/design/`](docs/design). Code changes are in [CHANGELOG.md](CHANGELOG.md).

Status: **Live** (on the site) · **Branch** (built, not merged) · **Parked** (decided to wait) · **Open** (concepts, no choice yet; none at the moment)

---

## 2026-12-15 · Small form animations · Live

- **Dropdowns** open and close with a short fade and slide (150 ms); the tick on the chosen option pops in.
- **Picking classes** (regular sign-up): the plain checkboxes became tappable rows with our own tick box; the row lights up in blue and the tick pops in. The choice cards (trial / regular) press in slightly and their dot pops in; the chosen form eases in.
- **Parent or guardian block** eases in from just above when the date of birth is under 18.

All are switched off for visitors with reduced motion.

![Class picker](docs/design/2026-12-15-class-picker.jpg)

## 2026-12-15 · Loading outside embeds · Live: A

The Spotify players popped up out of nowhere once Spotify had loaded. Three concepts:
**A** a grey skeleton shaped like the player that cross-fades into it, **B** an empty box the
player fades and rises into, **C** our own playlist card with the player loading only on tap.
Picked **A**, and used the same skeleton for the Instagram and TikTok images on the home
page. No skeleton for the rest of the site: pages are pre-rendered and appear at once.

| The three concepts (while loading) | A live: loading, then loaded |
| --- | --- |
| ![](docs/design/2026-12-15-loading-concepts.jpg) | ![](docs/design/2026-12-15-spotify-skeleton.jpg) |

## 2026-12-15 · Typed text no longer in capitals · Live

Everything on the site is in capitals, including what people typed, so they couldn't check
the capitals in their name or email. Now typed text shows exactly as typed; labels and
placeholders stay in capitals.

![](docs/design/2026-12-15-typed-text-casing.jpg)

## 2026-12-15 · Form dropdowns · Live: Dinan chose A

**Decided: A is live on the site.** Before, the class, date and plan dropdowns were the browser's plain select boxes. The three directions we compared:

| A · Custom dropdown | B · Tap to pick (no dropdowns) | C · List, then summary |
| --- | --- | --- |
| ![](docs/design/2026-12-15-dropdown-a.jpg) | ![](docs/design/2026-12-15-dropdown-b.jpg) | ![](docs/design/2026-12-15-dropdown-c.jpg) |
| Same layout as now, but our own styled list with extra info per option (spots left, closed days). | Classes as tiles, dates as big date blocks in a swipeable row. Fewest taps on a phone. | The chosen class collapses into a summary; dates as a list with times. Calm and clear. |

B was also mocked up with spots left on every date block. Dinan chose **A**. Built for the class,
date, plan and "What for?" fields: closed days and full dates stay in the list (greyed out,
with the reason), dates with 3 or fewer spots get a highlighted "3 spots left", the others
show "8 spots". Works with the keyboard and screen readers.

| Live, desktop | Live, phone |
| --- | --- |
| ![](docs/design/2026-12-15-dropdown-a-live-desktop.jpg) | ![](docs/design/2026-12-15-dropdown-a-live-phone.jpg) |

## 2026-12-15 · Dutch version · Live

Whole site in Dutch under `/nl`. Picked **A + C** from three switch concepts:
an "EN / NL" switch in the header, plus a one-time suggestion bar for visitors
whose browser is set to Dutch (never an automatic redirect). Rejected: the switch
only inside the menu (too hidden).

| Header switch | Suggestion bar, phone | Suggestion bar, desktop |
| --- | --- | --- |
| ![](docs/design/2026-12-15-dutch-home.jpg) | ![](docs/design/2026-12-15-dutch-suggest-mobile.jpg) | ![](docs/design/2026-12-15-dutch-suggest-desktop.jpg) |

## 2026-12-15 · Founder bio in two columns (desktop) · Live

With the real bio (five paragraphs) the text ran far past the photo. On large
screens the bio now flows over two columns and the photo column is a bit
narrower; tablets and phones keep one column. The intro text stays one column
(the earlier concept put both in columns).

| Before (top) / after (bottom), 1440 wide | 1920 wide |
| --- | --- |
| ![](docs/design/2026-12-15-about-founder-columns-1440.jpg) | ![](docs/design/2026-12-15-about-founder-columns-1920.jpg) |

## 2026-12-15 · Date of birth instead of age buttons · Live

Dinan wants everyone's date of birth. The two age buttons are replaced by a date of
birth field; a date under 18 opens the parent or guardian block by itself. The admin
shows "Born 20 Jun 2011 · 15" on each booking.

![](docs/design/2026-12-15-dob-guardian-form.jpg)

## 2026-12-15 · Under-18 sign-ups · Live (first version)

First version: age choice as two big buttons ("18 or older" / "Under 18"), later
replaced by date of birth (above). The parent or guardian fields have a blue line
on the left so they read as one block. Admin got an "Under 18" tab.

| Form | Admin |
| --- | --- |
| ![](docs/design/2026-12-15-under18-form.jpg) | ![](docs/design/2026-12-15-under18-admin.jpg) |

## 2026-12-15 · Music (Spotify) · Live

Three concepts: A Spotify's own player, B a cover grid like the Instagram grid,
C genre tags per class. Picked **A** (fully automatic: edit the playlist in
Spotify and the site follows). Only one player plays at a time. Known limit:
Spotify shows its own "Get Spotify" banner to visitors who aren't logged in.

| Community | Classes |
| --- | --- |
| ![](docs/design/2026-12-15-spotify-community.jpg) | ![](docs/design/2026-12-15-spotify-classes.jpg) |

## 2026-12-15 · SEO details · Live

Every image has alt text; the home page heading reads "D.NIS Dance Studio · Dance
classes in Leeuwarden" for Google while looking the same on screen.

## 2026-12-15 · Contact page socials · Live

YouTube removed from the Contact page (the menu already swapped it for Spotify on 7 Dec).

## 2026-12-14 · KvK number in the footer · Live

![](docs/design/2026-12-14-footer-kvk.jpg)

## 2026-12-07 · Menu socials · Live

YouTube replaced by Spotify in the full-screen menu.

## 2026-12-05 · Hero fade into the page · Live

The hero photo/video ended in a hard line. Four concepts compared with the original:

| Original | A · Long fade | B · Short fade | C | D |
| --- | --- | --- | --- | --- |
| ![](docs/design/2026-12-05-hero-blend-none.jpg) | ![](docs/design/2026-12-05-hero-blend-a.jpg) | ![](docs/design/2026-12-05-hero-blend-b.jpg) | ![](docs/design/2026-12-05-hero-blend-c.jpg) | ![](docs/design/2026-12-05-hero-blend-d.jpg) |

Tried **B** first, then settled on **A, the long fade** (the hero melts into the black over half its height).

![Final](docs/design/2026-12-05-hero-final.jpg)

## 2026-12-04 · Sign-up: one choice instead of two forms · Live

Two sign-up forms next to each other were confusing. Three concepts; picked **C:
choice cards** (free trial or regular classes), with the class times beside the form on desktop.

| Before | A | B | C | Final (C) |
| --- | --- | --- | --- | --- |
| ![](docs/design/2026-12-04-signup-current.jpg) | ![](docs/design/2026-12-04-signup-concept-a.jpg) | ![](docs/design/2026-12-04-signup-concept-b.jpg) | ![](docs/design/2026-12-04-signup-concept-c.jpg) | ![](docs/design/2026-12-04-signup-final-c.jpg) |

## 2026-12-04 · About page in two columns (desktop) · Partly live

First concept: intro and founder bio in columns. On 15 Dec only the founder bio went live (see above); the intro stays one column.

| Intro, before / after | Founder, before / after |
| --- | --- |
| ![](docs/design/2026-12-04-about-intro-compare.jpg) | ![](docs/design/2026-12-04-about-founder-compare.jpg) |

## 2026-12-04 · Smaller fixes · Live

- **Menu** fits every screen height, including 1366×768 laptops.
- **"No classes" box** on the agenda for holidays.
- **Visitor statistics** tab in the admin.

| Menu at 1366×768 | Closed days on the agenda | Visitor stats |
| --- | --- | --- |
| ![](docs/design/2026-12-04-menu-1366.jpg) | ![](docs/design/2026-12-04-agenda-closed.jpg) | ![](docs/design/2026-12-04-admin-stats.jpg) |

## 2026-12-03 · Book us page and announcement bar · Live

A page for festivals, workshops and shows, and a blue announcement bar (e.g. Christmas break) set in Sanity.

| Book us | Announcement bar |
| --- | --- |
| ![](docs/design/2026-12-03-book-us.jpg) | ![](docs/design/2026-12-03-announcement.jpg) |

## Earlier (no screenshots kept)

- Sticky header that hides while scrolling down and returns when scrolling up; "back to top" button.
- No visible page scrollbar; text can't be accidentally selected while swiping.
- Full DDS logo as favicon (192×192, for Google).
