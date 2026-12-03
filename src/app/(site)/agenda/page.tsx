import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AddToCalendar } from "@/components/agenda/AddToCalendar";
import { AgendaList } from "@/components/agenda/AgendaList";
import { PageHeader } from "@/components/ui/PageHeader";
import { eventTypeLabel } from "@/content/event-types";
import { getAgenda } from "@/lib/agenda";
import { getAgendaPage, getHomePage, getSiteSettings } from "@/lib/content";
import { shortDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { eventsJsonLd, jsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getAgendaPage()).seo, "/agenda");
}

export default async function AgendaPage() {
  const [page, agenda, home, settings] = await Promise.all([getAgendaPage(), getAgenda(), getHomePage(), getSiteSettings()]);
  const past = agenda.past.filter((e) => e.image).slice(0, 4);

  const links = (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium tracking-[0.08em]">
      <AddToCalendar label={page.subscribe?.label || "Add to my calendar"} siteUrl={siteUrl} />
      {page.follow ? (
        <a href={page.follow.href} target="_blank" rel="noopener noreferrer" className="link-underline">
          {page.follow.label}
        </a>
      ) : null}
    </div>
  );

  return (
    <>
      {agenda.upcoming.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(eventsJsonLd(settings, agenda.upcoming.slice(0, 20)))} />
      ) : null}
      <PageHeader title={page.header.title} script={page.header.script} aside={links} />

      {page.classesNote ? (
        <p className="px-gutter pb-5 text-xs tracking-[0.12em] text-white/70 md:px-gutter-lg md:text-[13px]">
          {page.classesNote} ·{" "}
          <Link href="/classes" className="text-sky hover:text-white">
            Classes
          </Link>
        </p>
      ) : null}

      <AgendaList
        events={agenda.upcoming}
        allLabel={page.allFilterLabel}
        emptyText={page.emptyText}
        ticketsLabel={home.sections.ticketsLabel}
        freeLabel={home.sections.freeLabel}
      />

      {past.length ? (
        <section aria-labelledby="past-title" className="flex flex-col gap-8 bg-brand-blue px-gutter py-16 md:gap-10 md:px-gutter-lg md:py-[120px]">
          <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between">
            <h2 id="past-title" className="t-display text-[34px] tracking-[-0.03em] md:text-[48px]">
              {page.pastHeading}
            </h2>
            {page.pastScript ? <p data-script className="t-script self-start text-2xl md:self-auto md:text-[30px]">{page.pastScript}</p> : null}
          </div>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {past.map((e) => (
              <li key={e.id} className="relative h-[220px] overflow-hidden bg-ground md:h-[clamp(260px,25vw,360px)]">
                <Image src={e.image!.src} alt={e.image!.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" style={{ objectPosition: e.image!.position ?? "50% 50%" }} />
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0)_55%,rgba(10,10,10,0.75)_100%)]" />
                <p className="absolute bottom-3 left-3 right-3 text-[11px] tracking-[0.12em] md:bottom-4 md:left-4 md:text-xs">
                  {e.title} · {shortDate(e.start)}
                  <span className="sr-only"> ({eventTypeLabel(e.type)})</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
