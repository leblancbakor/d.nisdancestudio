import { AgendaSection } from "@/components/home/AgendaSection";
import { ClassesSection } from "@/components/home/ClassesSection";
import { CommunitySection } from "@/components/home/CommunitySection";
import { FounderSection } from "@/components/home/FounderSection";
import { Hero } from "@/components/home/Hero";
import { Positioning } from "@/components/home/Positioning";
import { PricesSection } from "@/components/home/PricesSection";
import { ScheduleSection } from "@/components/home/ScheduleSection";
import { SocialSection } from "@/components/home/SocialSection";
import { Ticker } from "@/components/home/Ticker";
import {
  getClasses,
  getHomePage,
  getPricePlans,
  getSchedule,
  getSiteSettings,
} from "@/lib/content";
import { getAgenda } from "@/lib/agenda";
import { getTikTokVideos } from "@/lib/tiktok";
import { getInstagramPosts } from "@/lib/instagram";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { getI18n, getLang } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const [s, home, { tr }] = await Promise.all([getSiteSettings(), getHomePage(), getI18n()]);
  const city = s.address.city || "Leeuwarden";
  return pageMetadata(
    { title: home.seoTitle || tr.seo.homeTitle(s.name, city), description: home.seoDescription || undefined },
    "/",
    { absoluteTitle: true },
  );
}

export default async function Home() {
  const lang = await getLang();
  const [settings, home, classes, schedule, plans, agenda] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
    getClasses(),
    getSchedule(),
    getPricePlans(),
    getAgenda(lang),
  ]);
  const { sections } = home;
  const [posts, tiktok] = await Promise.all([getInstagramPosts(), getTikTokVideos(home.tiktokVideos)]);

  const socialPhotos = posts.length >= 4 ? posts.slice(0, 4).map((p) => ({ ...p.image, href: p.url })) : home.socialPhotos;

  return (
    <>
      <Hero hero={settings.hero} logoLines={settings.logoLines} lineSpacing={settings.logoLineSpacing} home={home} />
      <Ticker items={home.ticker} />
      <Positioning {...home.positioning} />
      <ClassesSection title={sections.classes} link={sections.classesLink} classes={classes} />
      <ScheduleSection
        title={sections.schedule}
        link={sections.scheduleLink}
        rowCta={sections.scheduleRowCta}
        slots={schedule}
      />
      <PricesSection title={sections.prices} link={sections.pricesLink} plans={plans} />
      <CommunitySection data={home.community} />
      <FounderSection data={home.founder} />
      <SocialSection heading={home.socialHeading} social={settings.social} photos={socialPhotos} tiktok={tiktok} />
      <AgendaSection
        title={sections.agenda}
        link={sections.agendaLink}
        events={agenda.upcoming.slice(0, 3)}
        ticketsLabel={sections.ticketsLabel}
        freeLabel={sections.freeLabel}
      />
    </>
  );
}
