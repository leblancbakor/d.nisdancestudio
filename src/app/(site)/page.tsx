import { AgendaSection } from "@/components/home/AgendaSection";
import { ClassesSection } from "@/components/home/ClassesSection";
import { CommunitySection } from "@/components/home/CommunitySection";
import { FounderSection } from "@/components/home/FounderSection";
import { Hero } from "@/components/home/Hero";
import { LatestVideo } from "@/components/home/LatestVideo";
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
import { shortDate } from "@/lib/format";
import { captionTitle, getInstagramPosts } from "@/lib/instagram";

export default async function Home() {
  const [settings, home, classes, schedule, plans, agenda] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
    getClasses(),
    getSchedule(),
    getPricePlans(),
    getAgenda(),
  ]);
  const { sections } = home;
  const posts = await getInstagramPosts();

  // Auto mode: the newest Instagram video. CMS title/meta still win when filled in;
  // the CMS poster is only the fallback for when the feed is down or not set up.
  const video = home.latestVideo;
  const newest = video.mode === "auto" ? posts.find((p) => p.isVideo) : undefined;
  const latestVideo = newest
    ? {
        ...video,
        url: newest.url,
        poster: newest.image,
        title: video.title || captionTitle(newest.caption),
        meta: video.meta || (newest.timestamp ? `Instagram · ${shortDate(newest.timestamp)}` : ""),
      }
    : video;

  const socialPhotos = posts.length >= 4 ? posts.slice(0, 4).map((p) => ({ ...p.image, href: p.url })) : home.socialPhotos;

  return (
    <>
      <Hero hero={settings.hero} logoLines={settings.logoLines} home={home} />
      <Ticker items={home.ticker} />
      <LatestVideo {...latestVideo} profileUrl={settings.social.instagram} />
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
      <SocialSection heading={home.socialHeading} social={settings.social} photos={socialPhotos} />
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
