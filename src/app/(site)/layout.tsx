import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BackToTop } from "@/components/layout/BackToTop";
import { PageViews } from "@/components/layout/PageViews";
import { Analytics } from "@vercel/analytics/next";
import { Motion } from "@/components/motion/Motion";
import { getSiteSettings } from "@/lib/content";
import { fontVariables } from "@/lib/fonts";
import { jsonLd, studioJsonLd, websiteJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${s.name} | ${s.tagline}`, template: `%s | ${s.name}` },
    description: s.seoDescription || s.slogan,
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={fontVariables}>
      <body className={`min-h-svh bg-ground ${settings.announcement ? "has-announcement" : ""}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd([studioJsonLd(settings), websiteJsonLd(settings)])} />
        <SiteHeader settings={settings} />
        <Motion />
        <div data-menu-inert className="flex min-h-svh flex-col">
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter settings={settings} />
          <BackToTop />
          <PageViews />
          <Analytics />
        </div>
      </body>
    </html>
  );
}
