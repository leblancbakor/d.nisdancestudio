import type { Metadata } from "next";
import { Ticker } from "@/components/home/Ticker";
import { RegularForm } from "@/components/forms/RegularForm";
import { TrialForm } from "@/components/forms/TrialForm";
import { SignupSwitcher } from "@/components/forms/SignupSwitcher";
import { TrialLink } from "@/components/forms/TrialLink";
import { CmsImage } from "@/components/ui/CmsImage";
import { HoverVideo } from "@/components/ui/HoverVideo";
import { Intro, PageHeader } from "@/components/ui/PageHeader";
import { getTrialOptions } from "@/lib/booking";
import { getClasses, getClassesPage, getPricePlans } from "@/lib/content";
import { getI18n } from "@/i18n/server";
import { formatPrice, timeRange, weekdayName } from "@/lib/format";
import Link from "next/link";
import { resolveImage } from "@/lib/images";
import { Rich } from "@/components/ui/Rich";
import { SpotifyEmbed } from "@/components/ui/SpotifyEmbed";
import { pageMetadata } from "@/lib/seo";
import { paymentsOnline } from "@/server/config";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getClassesPage()).seo, "/classes");
}

export default async function ClassesPage() {
  const { lang, tr, href: toLang } = await getI18n();
  const [page, classes, plans, trial] = await Promise.all([getClassesPage(), getClasses(), getPricePlans(), getTrialOptions(lang)]);

  return (
    <>
      <PageHeader title={page.header.title} script={page.header.script} aside={<Intro text={page.header.intro} />} />
      <div className="mb-14 md:mb-0">
        <Ticker items={page.ticker} />
      </div>

      {classes.map((c, i) => {
        const slot = c.slots[0];
        const flip = i % 2 === 1;
        const last = i === classes.length - 1;
        return (
          <section
            key={c._id}
            id={c.slug}
            aria-labelledby={`${c.slug}-title`}
            className={`flex scroll-mt-28 flex-col gap-4 px-gutter pb-16 md:grid md:grid-cols-2 md:items-center md:gap-16 md:px-gutter-lg md:pb-0 md:pt-[120px] ${last ? "md:pb-[120px]" : ""}`}
          >
            <div data-reveal className={`relative h-[300px] overflow-hidden bg-surface md:h-[clamp(400px,36vw,520px)] ${flip ? "md:order-2" : ""}`}>
              <CmsImage image={resolveImage(c.image, tr.alt.danceClass(c.title))} sizes="(min-width: 768px) 50vw, 100vw" position="50% 40%" priority={i === 0} />
              <HoverVideo src={c.previewUrl} position="50% 40%" />
            </div>
            <div data-reveal className="flex flex-col gap-4 md:gap-6">
              {slot ? (
                <p className="text-xs tracking-[0.12em] text-sky md:text-[13px] md:tracking-[0.14em]">
                  {weekdayName(slot.weekday, false, lang)} · {timeRange(slot.start, slot.end)}
                  {c.levelLabel ? ` · ${c.levelLabel}` : ""}
                </p>
              ) : null}
              <h2 id={`${c.slug}-title`} className="t-display text-[34px] leading-[0.98] md:text-[clamp(44px,4.4vw,64px)] md:leading-[0.95] md:tracking-[-0.03em]">
                {c.title}
              </h2>
              {c.description ? <p className="max-w-[560px] text-[15px] leading-[1.55] text-muted md:text-base md:leading-[1.6]"><Rich text={c.description} /></p> : null}
              <SpotifyEmbed url={c.playlist} title={tr.classes.playlist(c.title)} compact className="max-w-[560px]" />
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-10 md:pt-2">
                {page.trialCta ? (
                  <TrialLink slug={c.slug} className="btn-primary w-full md:w-auto">
                    {page.trialCta}
                  </TrialLink>
                ) : null}
                {page.regularCta ? (
                  <a href="#signup" className="link-underline self-start md:self-auto md:text-[15px]">
                    {page.regularCta}
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        );
      })}

      <section
        id="signup"
        aria-labelledby="signup-title"
        className="on-blue flex scroll-mt-20 flex-col gap-10 bg-brand-blue px-gutter py-16 md:gap-14 md:px-gutter-lg md:py-[120px]"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-16">
          <h2 id="signup-title" className="t-display text-[46px] leading-[0.95] tracking-[-0.03em] md:text-[72px]">
            {page.signupHeading}
          </h2>
          {page.signupScript ? <p data-script className="t-script self-start text-[26px] md:self-auto md:pb-2 md:text-[34px]">{page.signupScript}</p> : null}
        </div>
        <SignupSwitcher
          options={[
            { id: "trial", title: page.trialForm.heading || tr.trial.heading, sub: page.trialForm.body ?? "", tag: tr.trial.tag },
            {
              id: "regular",
              title: page.regularForm.heading || tr.regular.heading,
              sub: page.regularForm.body ?? "",
              tag: plans.length ? tr.regular.from(formatPrice(Math.min(...plans.map((p) => p.price)), lang)) : "",
            },
          ]}
          trial={<TrialForm hideHeading classes={trial.classes} copy={page.trialForm} />}
          regular={
            <RegularForm
              hideHeading
              paymentsOnline={paymentsOnline}
              plans={plans.map(({ sku, title, price, unitShort, kind, classesPerWeek }) => ({ sku, title, price, unitShort, kind, classesPerWeek }))}
              classes={trial.classes.map(({ slug, label }) => ({ slug, label }))}
              copy={page.regularForm}
            />
          }
          aside={
            <div className="flex flex-col gap-4 border-t border-white/60 pt-7">
              <h3 className="text-xs tracking-[0.12em] text-white md:text-[13px]">{tr.signup.classTimes}</h3>
              <ul className="flex flex-col">
                {classes.flatMap((c) =>
                  c.slots.map((s) => (
                    <li key={`${c._id}-${s.weekday}-${s.start}`} className="flex flex-col gap-0.5 border-b border-white/25 py-3 text-[15px]">
                      <span className="text-white">{c.title}</span>
                      <span className="text-white/75">
                        {weekdayName(s.weekday, false, lang)} · {timeRange(s.start, s.end)}
                        {c.levelLabel ? ` · ${c.levelLabel}` : ""}
                      </span>
                    </li>
                  )),
                )}
              </ul>
              <Link href={toLang("/prices")} className="link-underline self-start text-sm">
                {tr.signup.allPrices}
              </Link>
            </div>
          }
        />
      </section>
    </>
  );
}
