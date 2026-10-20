import localFont from "next/font/local";

// All fonts are self-hosted (latin subset, OFL-1.1 from Google Fonts via
// Fontsource). No runtime calls to Google, and Agrandir Narrow drops in
// the same way once Dinan sends the licensed files.

// Display / headings: Unbounded 700, all caps (variable 200–900).
export const unbounded = localFont({
  src: "../fonts/unbounded-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--font-unbounded",
  display: "swap",
});

// Loudest single line per page + logo stand-in.
export const anton = localFont({
  src: "../fonts/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

// Small text. Stand-in for Agrandir Narrow (brand font). To swap: drop the
// licensed woff2 files in src/fonts and point src here; keep the variable.
export const narrow = localFont({
  src: "../fonts/archivo-narrow-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-narrow",
  display: "swap",
});

// Accent / script marks. Not preloaded: decorative and the largest file.
export const lacquer = localFont({
  src: "../fonts/lacquer-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-lacquer",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  unbounded.variable,
  anton.variable,
  narrow.variable,
  lacquer.variable,
].join(" ");
