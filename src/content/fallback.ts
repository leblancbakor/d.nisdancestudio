import type { SiteSettings } from "./types";

// Seed content taken from the approved wireframes and build brief.
// Used until Sanity is wired up (build step 2), then becomes the seed
// import for the siteSettings document. Components never import this
// file directly: they go through getSiteSettings().

export const fallbackSettings: SiteSettings = {
  name: "D.NIS Dance Studio",
  logoLines: ["D.NIS", "Dance", "Studio"],
  tagline: "Create. Move. Evolve.",
  slogan: "There is room for all of us.",
  address: {
    street: "Ruiterskwartier 41",
    postcode: "8911 BP",
    city: "Leeuwarden",
  },
  scheduleSummary: "Every Friday 18:00 – 21:00",
  social: {
    instagram: "https://www.instagram.com/d.nisdancestudio/",
    tiktok: "https://www.tiktok.com/@d.nisdancestudio",
    youtube: "https://www.youtube.com/@d.nisdancestudio",
    // Open questions for Dinan: WhatsApp group link, contact email, Spotify.
  },
  nav: {
    homeDesktop: [
      { label: "Schedule", href: "/#schedule" },
      { label: "Prices", href: "/prices" },
      { label: "Free trial", href: "/classes#free-trial", accent: true },
    ],
    homeMobile: [
      { label: "Prices", href: "/prices" },
      { label: "Free trial", href: "/classes#free-trial", accent: true },
    ],
    innerMobile: [
      { label: "Free trial", href: "/classes#free-trial", accent: true },
    ],
    overlay: [
      { label: "Home", href: "/" },
      { label: "Classes", href: "/classes" },
      { label: "Prices", href: "/prices" },
      { label: "Agenda", href: "/agenda" },
      { label: "Community", href: "/community" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
    footerPages: [
      { label: "About us", shortLabel: "About", href: "/about" },
      { label: "Classes", href: "/classes" },
      { label: "Prices", href: "/prices" },
      { label: "Agenda", href: "/agenda" },
      { label: "Community", href: "/community" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
  overlayCta: {
    label: "Book your free trial",
    href: "/classes#free-trial",
    accent: true,
  },
  hero: {
    still: {
      src: "/media/hero-still.jpg",
      alt: "",
      width: 1318,
      height: 518,
    },
  },
};
