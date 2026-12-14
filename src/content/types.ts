// Shapes components receive. src/lib/content.ts maps Sanity query results
// into these, applying defaults, so components never see raw CMS data.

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
  whatsappNumber?: string;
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
  /** Uploaded SVG/PNG logo. Null until the brand-kit logo is in the CMS. */
  logoUrl: string | null;
  /** Social share image (Site settings → SEO), or null. */
  ogImageUrl: string | null;
  seoDescription: string;
  /** Logo lines, stacked. Replaced by the SVG logo once it arrives. */
  logoLines: string[];
  /** Line height for the typeset logo lines (e.g. 0.86), or null for the default. */
  logoLineSpacing: number | null;
  tagline: string;
  slogan: string;
  address: { street: string; postcode: string; city: string; mapsUrl?: string };
  /** Chamber of Commerce (KvK) number, shown in the footer. */
  kvk: string | null;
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
  overlayCta: NavLink | null;
  /** Site-wide bar at the top (e.g. holiday closure), or null when off / outside its dates. */
  announcement: { text: string; link: NavLink | null } | null;
  /** Hero master, reused blurred behind the overlay menu. */
  hero: {
    still: Media;
    stillMobile: Media | null;
    video?: { mp4: string };
    videoMobile?: { mp4: string };
    /** 0–90: how much the hero media is darkened. */
    darken: number;
  };
};
