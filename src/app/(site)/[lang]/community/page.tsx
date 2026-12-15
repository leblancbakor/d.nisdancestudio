import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CmsImage } from "@/components/ui/CmsImage";
import { Closing } from "@/components/ui/Closing";
import { Intro, PageHeader } from "@/components/ui/PageHeader";
import { getCommunityPage, getSiteSettings } from "@/lib/content";
import { Rich } from "@/components/ui/Rich";
import { SpotifyEmbed } from "@/components/ui/SpotifyEmbed";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getCommunityPage()).seo, "/community");
}

const isExternal = (href: string) => /^https?:/.test(href);

export default async function CommunityPage() {
  const [page, settings, { tr, href: toLang }] = await Promise.all([getCommunityPage(), getSiteSettings(), getI18n()]);
  // The chat button uses the WhatsApp group link from Site settings when there is one.
  const chatHref = settings.social.whatsapp || page.groupChat.cta?.href || toLang("/contact");

  return (
    <>
      <div className="relative overflow-hidden">
        {page.watermark ? (
          <span
            aria-hidden="true"
            data-parallax="0.6"
            className="t-display pointer-events-none absolute -right-6 top-24 select-none text-[160px] font-extrabold leading-[0.8] tracking-[-0.04em] text-white/[0.04] md:-right-10 md:top-28 md:text-[clamp(240px,26vw,380px)]"
          >
            {page.watermark}
          </span>
        ) : null}
        <PageHeader title={page.header.title} script={page.header.script} scriptFirst titleClassName="md:max-w-[1200px]" />
        <div className="relative flex flex-col gap-6 px-gutter pb-16 md:gap-10 md:px-gutter-lg md:pb-[120px]">
          <div className="max-w-[1000px] text-white/85 md:[&>div]:grid md:[&>div]:grid-cols-2 md:[&>div]:gap-16 md:[&_p]:text-base">
            <Intro text={page.header.intro} />
          </div>
          {page.primary || page.secondary ? (
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
              {page.primary ? (
                <a href={page.primary.href} className="btn-light w-full md:w-auto">
                  {page.primary.label}
                </a>
              ) : null}
              {page.secondary ? (
                <a href={page.secondary.href} className="link-underline self-start md:self-auto md:text-[15px]">
                  {page.secondary.label}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {page.photo ? (
        <div className="relative h-[300px] overflow-hidden bg-surface md:h-[clamp(420px,44vw,640px)]">
          <CmsImage image={page.photo} sizes="100vw" />
        </div>
      ) : null}

      <section
        id="group-chat"
        aria-labelledby="chat-title"
        className="flex scroll-mt-24 flex-col gap-5 px-gutter py-16 md:grid md:grid-cols-[5fr_7fr] md:items-start md:gap-20 md:px-gutter-lg md:py-[120px]"
      >
        <h2 id="chat-title" className="t-display text-[34px] leading-[0.98] md:text-[56px] md:leading-[0.95] md:tracking-[-0.03em]">
          {page.groupChat.heading}
        </h2>
        <div className="flex max-w-[640px] flex-col gap-5 md:gap-7">
          <p className="text-[15px] leading-[1.55] text-muted md:text-base md:leading-[1.6]"><Rich text={page.groupChat.body} /></p>
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-10">
            {page.groupChat.cta ? (
              isExternal(chatHref) ? (
                <a href={chatHref} target="_blank" rel="noopener noreferrer" className="btn-primary w-full md:w-auto">
                  {page.groupChat.cta.label}
                </a>
              ) : (
                <Link href={chatHref} className="btn-primary w-full md:w-auto">
                  {page.groupChat.cta.label}
                </Link>
              )
            ) : null}
            {page.groupChat.qrUrl ? (
              <Image
                src={page.groupChat.qrUrl}
                alt={tr.community.qrAlt}
                width={120}
                height={120}
                unoptimized
                className="hidden bg-white p-2 md:block"
              />
            ) : null}
          </div>
        </div>
      </section>

      {page.music.playlist ? (
        <section
          id="music"
          aria-labelledby="music-title"
          className="flex scroll-mt-24 flex-col gap-6 px-gutter pb-16 md:grid md:grid-cols-[5fr_7fr] md:items-start md:gap-20 md:px-gutter-lg md:pb-[120px]"
        >
          <div className="flex flex-col gap-4 md:gap-6">
            <h2 id="music-title" className="t-display text-[34px] leading-[0.98] md:text-[56px] md:leading-[0.95] md:tracking-[-0.03em]">
              {page.music.heading}
            </h2>
            {page.music.script ? (
              <p data-script className="t-script self-start text-2xl md:text-[30px]">
                {page.music.script}
              </p>
            ) : null}
            {page.music.body ? <p className="max-w-[440px] text-[15px] leading-[1.55] text-muted md:text-base md:leading-[1.6]"><Rich text={page.music.body} /></p> : null}
          </div>
          <SpotifyEmbed url={page.music.playlist} title={tr.music.playlist(page.music.heading)} />
        </section>
      ) : null}

      {page.opportunities.length ? (
        <section
          id="opportunities"
          aria-labelledby="opps-title"
          className="flex scroll-mt-24 flex-col gap-6 px-gutter pb-16 md:gap-10 md:px-gutter-lg md:pb-[120px]"
        >
          <div className="flex flex-col gap-2.5 md:flex-row md:items-baseline md:justify-between">
            <h2 id="opps-title" className="t-display text-[34px] leading-[0.98] md:text-[56px] md:leading-[0.95] md:tracking-[-0.03em]">
              {page.opportunitiesHeading}
            </h2>
            {page.opportunitiesScript ? (
              <p data-script className="t-script self-start text-2xl md:self-auto md:text-[30px]">
                {page.opportunitiesScript}
              </p>
            ) : null}
          </div>
          {/* Opportunities tiles: one of the two places bordered boxes are allowed. */}
          <ul data-stagger className="grid gap-4 md:grid-cols-2">
            {page.opportunities.map((o) => (
              <li
                key={o.key}
                className={`relative flex min-h-[200px] flex-col justify-between gap-5 overflow-hidden px-6 py-7 md:min-h-[300px] md:gap-6 md:p-10 ${
                  o.highlight ? "bg-brand-blue" : "border border-white/30"
                }`}
              >
                {o.image ? (
                  <>
                    <CmsImage image={o.image} sizes="(min-width: 768px) 50vw, 100vw" />
                    <div aria-hidden="true" className="absolute inset-0 bg-ground/70" />
                  </>
                ) : null}
                <h3 className="t-display relative text-[22px] tracking-[-0.02em] md:text-[28px] md:tracking-[-0.01em]">{o.title}</h3>
                <p className={`relative text-[15px] leading-[1.55] md:leading-[1.6] ${o.image || o.highlight ? "text-white/90" : "text-muted"}`}><Rich text={o.body} /></p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Closing data={page.closing} />
    </>
  );
}
