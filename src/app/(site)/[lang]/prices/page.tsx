import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/ui/Closing";
import { Intro, PageHeader } from "@/components/ui/PageHeader";
import { getPricePlans, getPricesPage } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { Rich } from "@/components/ui/Rich";
import { pageMetadata } from "@/lib/seo";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getPricesPage()).seo, "/prices");
}

export default async function PricesPage() {
  const { lang, href: toLang } = await getI18n();
  const checkout = (sku: string) => toLang(`/classes?plan=${encodeURIComponent(sku)}#signup`);
  const [page, plans] = await Promise.all([getPricesPage(), getPricePlans()]);
  const monthly = plans.filter((p) => p.kind === "monthly");
  const payg = plans.filter((p) => p.kind !== "monthly");

  return (
    <>
      <PageHeader title={page.header.title} script={page.header.script} aside={<Intro text={page.header.intro} />} />

      {monthly.length ? (
        <section aria-labelledby="monthly-title" className="flex flex-col gap-5 px-gutter pb-14 md:gap-8 md:px-gutter-lg md:pb-0 md:pt-10">
          <h2 id="monthly-title" className="text-xs tracking-[0.12em] text-sky md:text-[13px] md:tracking-[0.14em]">
            {page.monthlyHeading}
          </h2>
          {/* Monthly plans are the one place cards are allowed. */}
          <ul data-stagger className="grid gap-5 md:grid-cols-3 md:items-stretch md:gap-4">
            {monthly.map((p) => (
              <li key={p._id} id={p.sku} className={`scroll-mt-28 ${p.highlight ? "mt-2 md:mt-0" : ""}`}>
                <Link
                  href={checkout(p.sku)}
                  className={`group relative flex h-full flex-col gap-4 px-6 py-7 hover:text-white md:min-h-[420px] md:gap-6 md:px-8 md:py-10 ${
                    p.highlight ? "bg-brand-blue" : "border border-white/25 transition-colors hover:border-white/60"
                  }`}
                >
                  {p.highlight && p.highlightLabel ? (
                    <span className="t-script absolute -top-4 right-4 -rotate-6 text-2xl md:-top-[18px] md:right-6 md:text-[30px]">{p.highlightLabel}</span>
                  ) : null}
                  <h3 className="t-display text-[22px] md:text-[28px] md:tracking-[-0.01em]">{p.title}</h3>
                  <p className="t-display text-[52px] tracking-[-0.03em] md:text-[clamp(56px,5vw,72px)]">
                    {formatPrice(p.price, lang)}
                    {p.unitShort ? (
                      <span className={`ml-1 font-small text-[13px] font-normal tracking-[0.1em] md:text-sm ${p.highlight ? "text-white/85" : "text-white/70"}`}>
                        {p.unitShort}
                      </span>
                    ) : null}
                  </p>
                  {p.description ? (
                    <p className={`grow text-[15px] leading-[1.55] md:leading-[1.6] ${p.highlight ? "text-white/90" : "text-muted"}`}><Rich text={p.description} /></p>
                  ) : (
                    <span className="grow" />
                  )}
                  <span
                    className={`flex min-h-12 items-center justify-center text-sm font-semibold tracking-[0.08em] transition-colors md:min-h-[52px] ${
                      p.highlight ? "bg-white text-ground group-hover:bg-sky" : "border border-white group-hover:bg-white group-hover:text-ground"
                    }`}
                  >
                    {p.ctaLabel}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {payg.length ? (
        <section aria-labelledby="payg-title" className="flex flex-col gap-5 px-gutter pb-16 md:gap-8 md:px-gutter-lg md:pb-0 md:pt-20">
          <h2 id="payg-title" className="text-xs tracking-[0.12em] text-sky md:text-[13px] md:tracking-[0.14em]">
            {page.paygHeading}
          </h2>
          <ul data-rows className="border-b border-hairline">
            {payg.map((p) => (
              <li key={p._id} id={p.sku} className="scroll-mt-28 border-t border-hairline">
                <Link
                  href={checkout(p.sku)}
                  className="row-nudge grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-5 md:h-24 md:grid-cols-[1fr_minmax(0,420px)_200px_160px] md:items-center md:gap-6 md:py-0"
                >
                  <span className="t-display text-xl tracking-normal md:text-[28px]">{p.title}</span>
                  <span className="t-display text-xl tracking-normal md:order-3 md:text-[28px]">{formatPrice(p.price, lang)}</span>
                  <span className="text-[13px] text-white/70 md:order-2 md:text-[15px]">{p.subtitle}</span>
                  <span className="justify-self-end text-sm font-medium text-sky md:order-4">{p.ctaLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {page.faq.length ? (
        <section aria-labelledby="faq-title" className="flex flex-col gap-6 px-gutter py-16 md:grid md:grid-cols-[5fr_7fr] md:gap-20 md:px-gutter-lg md:py-[120px]">
          <h2 id="faq-title" className="t-display text-[34px] leading-[0.98] tracking-[-0.03em] md:text-[48px]">
            {page.faqHeading}
          </h2>
          <dl data-rows className="border-b border-hairline">
            {page.faq.map((f) => (
              <div key={f.key} className="flex flex-col gap-2 border-t border-hairline py-5 text-[15px] leading-[1.6] md:grid md:grid-cols-[minmax(0,280px)_1fr] md:gap-8 md:py-6">
                <dt className="font-semibold">{f.title}</dt>
                <dd className="text-muted"><Rich text={f.body} /></dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <Closing data={page.closing} />
    </>
  );
}
