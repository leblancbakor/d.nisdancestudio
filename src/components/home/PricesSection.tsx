import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { NavLink } from "@/content/types";
import type { PricePlan } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { getI18n } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

type Props = { title: string; link: NavLink | null; plans: PricePlan[] };

// Rows, not cards. The highlighted plan gets the brand-blue band.
export async function PricesSection({ title, link, plans }: Props) {
  const { lang } = await getI18n();
  if (!plans.length) return null;
  const href = link?.href ?? localizePath("/prices", lang);

  return (
    <section
      id="prices"
      aria-labelledby="prices-title"
      className="flex flex-col gap-6 px-gutter pb-[72px] pt-6 md:gap-10 md:px-gutter-lg md:pb-[120px] md:pt-10"
    >
      <SectionHeader id="prices-title" title={title} link={link} />

      <ul>
        {plans.map((p, i) => {
          const last = i === plans.length - 1;
          return (
            <li
              key={p._id}
              className={
                p.highlight
                  ? "-mx-4 bg-brand-blue px-4 md:-mx-6 md:px-6"
                  : `border-t border-hairline ${last ? "border-b" : ""}`
              }
            >
              <Link
                href={`${href}#${p.sku}`}
                className="row-nudge flex items-baseline justify-between gap-4 py-[18px] md:grid md:h-20 md:grid-cols-[1fr_minmax(0,360px)_200px_140px] md:items-center md:gap-6 md:py-0"
              >
                <span className="t-display flex flex-wrap items-center gap-x-4 gap-y-1 text-lg tracking-normal md:text-[22px]">
                  {p.title}
                  {p.highlight && p.highlightLabel ? (
                    <span className="t-script -rotate-[4deg] text-base md:text-xl">{p.highlightLabel}</span>
                  ) : null}
                </span>
                <span className={`hidden md:block ${p.highlight ? "text-white/85" : "text-white/70"}`}>{p.subtitle}</span>
                <span className="t-display shrink-0 text-lg tracking-normal md:text-[22px]">
                  {formatPrice(p.price, lang)}
                  {p.unitShort ? (
                    <span className={`ml-1 font-small text-xs font-normal tracking-[0.03em] md:hidden ${p.highlight ? "text-white/85" : "text-white/70"}`}>
                      {p.unitShort}
                    </span>
                  ) : null}
                </span>
                <span className={`hidden justify-self-end text-[13px] md:block ${p.highlight ? "text-white/85" : "text-white/70"}`}>
                  {p.unitLabel}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
