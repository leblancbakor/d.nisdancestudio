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
  getUpcomingEvents,
} from "@/lib/content";

export default async function Home() {
  const [settings, home, classes, schedule, plans, events] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
    getClasses(),
    getSchedule(),
    getPricePlans(),
    getUpcomingEvents(3),
  ]);
  const { sections } = home;

  return (
    <>
      <Hero hero={settings.hero} logoLines={settings.logoLines} home={home} />
      <Ticker items={home.ticker} />
      <LatestVideo {...home.latestVideo} profileUrl={settings.social.instagram} />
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
      <SocialSection heading={home.socialHeading} social={settings.social} photos={home.socialPhotos} />
      <AgendaSection
        title={sections.agenda}
        link={sections.agendaLink}
        events={events}
        ticketsLabel={sections.ticketsLabel}
        freeLabel={sections.freeLabel}
      />
    </>
  );
}
