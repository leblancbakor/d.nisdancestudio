// Separate root layout: the Studio must not inherit the site's header,
// footer or global styles (uppercase body, Tailwind preflight).
export { metadata, viewport } from "next-sanity/studio";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
