import type { Metadata } from "next";
import { CmsImage } from "@/components/ui/CmsImage";
import { Closing } from "@/components/ui/Closing";
import { PageHeader } from "@/components/ui/PageHeader";
import { getAboutPage } from "@/lib/content";
import { Rich } from "@/components/ui/Rich";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getAboutPage()).seo, "/about");
}

export default async function AboutPage() {
  const page = await getAboutPage();

  return (
    <>
      <PageHeader title={page.header.title} script={page.header.script} />

      {page.introHeading || page.introBody.length ? (
        <section className="flex flex-col gap-5 px-gutter pb-16 md:grid md:grid-cols-[5fr_7fr] md:gap-20 md:px-gutter-lg md:pb-[120px]">
          {page.introHeading ? (
            <h2 data-reveal className="font-display text-[22px] font-medium uppercase leading-[1.2] tracking-[-0.01em] md:text-[28px]">
              {page.introHeading}
            </h2>
          ) : null}
          {/* Two text columns on desktop; one column on phones and tablets. */}
          <div
            data-reveal
            className="flex max-w-[640px] flex-col gap-5 text-[15px] leading-[1.55] text-muted md:text-base md:leading-[1.6] lg:block lg:max-w-none lg:columns-2 lg:gap-x-12 lg:[&>p]:mb-5"
          >
            {page.introBody.map((p, i) => (
              <p key={i}><Rich text={p} /></p>
            ))}
          </div>
        </section>
      ) : null}

      {page.photo ? (
        <figure className="relative h-[360px] overflow-hidden bg-surface md:h-[clamp(420px,43vw,620px)]">
          <CmsImage image={page.photo} sizes="100vw" />
          {page.photoCaption ? (
            <figcaption className="absolute bottom-5 left-gutter text-xs tracking-[0.12em] text-sky md:bottom-12 md:left-gutter-lg md:text-[13px] md:tracking-[0.14em]">
              {page.photoCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {page.pillars.length ? (
        <section data-stagger className="grid gap-9 px-gutter py-16 md:grid-cols-3 md:gap-12 md:px-gutter-lg md:py-[120px]">
          {page.pillars.map((f) => (
            <div key={f.key} className="flex flex-col gap-3 border-t border-sky pt-5 md:gap-5 md:pt-7">
              <h2 className="t-display text-2xl tracking-[-0.02em] md:text-[28px] md:tracking-[-0.01em]">{f.title}</h2>
              <p className="text-[15px] leading-[1.55] text-muted md:leading-[1.6]"><Rich text={f.body} /></p>
            </div>
          ))}
        </section>
      ) : null}

      {page.founder ? (
        <section
          aria-labelledby="founder-title"
          className="on-blue flex flex-col gap-5 bg-brand-blue px-gutter py-16 md:grid md:grid-cols-[5fr_7fr] md:items-center md:gap-20 md:px-gutter-lg md:py-[120px]"
        >
          <div data-parallax="0.85" className="relative h-[440px] overflow-hidden bg-ground md:h-[clamp(480px,44vw,640px)]">
            <CmsImage image={page.founder.portrait} sizes="(min-width: 768px) 40vw, 100vw" position="50% 20%" />
          </div>
          <div className="flex flex-col gap-5 md:gap-7">
            {page.founder.role ? <p className="text-xs tracking-[0.12em] text-sky md:text-[13px] md:tracking-[0.14em]">{page.founder.role}</p> : null}
            <h2 id="founder-title" className="t-display text-[38px] leading-[0.98] md:text-[clamp(48px,4.4vw,64px)] md:leading-[0.95] md:tracking-[-0.03em]">
              {page.founder.name}
            </h2>
            <div className="flex max-w-[560px] flex-col gap-3 text-[15px] leading-[1.55] text-white/85 md:gap-4 md:text-base md:leading-[1.6] lg:block lg:max-w-none lg:columns-2 lg:gap-x-10 lg:[&>p]:mb-4">
              {page.founder.bio.map((p, i) => (
                <p key={i}><Rich text={p} /></p>
              ))}
            </div>
            {page.founderScript ? <p data-script className="t-script self-start text-[28px] md:text-[32px]">{page.founderScript}</p> : null}
          </div>
        </section>
      ) : null}

      <div className="md:pt-[120px]">
        <Closing data={page.closing} />
      </div>
    </>
  );
}
