// Content shapes. These mirror the Sanity documents planned for step 2,
// so swapping the source in src/lib/content.ts does not touch components.

export type NavLink = {
  label: string;
  href: string;
  /** Light-blue accent (used for "Free trial"). */
  accent?: boolean;
  /** Shorter label for tight spots (mobile footer). */
  shortLabel?: string;
};

export type SocialLinks = {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  spotify?: string;
  whatsapp?: string;
  email?: string;
};

export type Media = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type SiteSettings = {
  name: string;
  /** Logo lines, stacked. Replaced by the SVG logo once it arrives. */
  logoLines: string[];
  tagline: string;
  slogan: string;
  address: { street: string; postcode: string; city: string };
  /** Short schedule line for the footer, e.g. "Every Friday 18:00 – 21:00". */
  scheduleSummary: string;
  social: SocialLinks;
  nav: {
    /** Desktop home: inline links before the hamburger. */
    homeDesktop: NavLink[];
    /** Mobile home: inline links before the hamburger. */
    homeMobile: NavLink[];
    /** Inner pages, mobile: inline links before the hamburger. */
    innerMobile: NavLink[];
    /** Full-screen overlay menu. */
    overlay: NavLink[];
    /** Footer "Pages" column. */
    footerPages: NavLink[];
    /** Footer legal links. */
    legal: NavLink[];
  };
  overlayCta: NavLink;
  /** Hero master, reused blurred behind the overlay menu. */
  hero: { still: Media; video?: { mp4: string; webm?: string } };
};
