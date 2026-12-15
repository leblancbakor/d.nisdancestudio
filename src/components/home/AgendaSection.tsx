import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getI18n } from "@/i18n/server";
import { localizePath } from "@/i18n/config";
import type { NavLink } from "@/content/types";
import type { AgendaEvent } from "@/lib/agenda";
import { formatEventWhen, formatPrice } from "@/lib/format";

type Props = {
  title: string;
  link: NavLink | null;
  events: AgendaEvent[];
  ticketsLabel: string;
  freeLabel: string;
};

// Next three events. Hidden when nothing is planned (the Agenda page has
// the full calendar and its own empty state).
export async function AgendaSection({ title, link, events, ticketsLabel, freeLabel }: Props) {
  const { lang, tr } = await getI18n();
  if (!events.length) return null;
  const href = link?.href ?? localizePath("/agenda", lang);

  return (
    <section
      id="events"
      aria-labelledby="agenda-title"
      className="flex flex-col gap-6 px-gutter pb-[72px] md:gap-10 md:px-gutter-lg md:pb-[120px] md:pt-10"
    >
      <SectionHeader id="agenda-title" title={title} link={link} />
      <ul className="border-b border-hairline">
        {events.map((e) => {
          const type = e.type ? (tr.agenda.type[e.type] ?? "") : "";
          const price = e.price ? `${ticketsLabel} ${formatPrice(e.price, lang)}`.trim() : freeLabel;
          return (
            <li key={e.id} className="border-t border-hairline">
              <Link
                href={`${href}#${e.anchor}`}
                className="row-nudge flex flex-col gap-1.5 py-5 md:grid md:grid-cols-[200px_1fr_260px_160px] md:items-baseline md:gap-6 md:py-7"
              >
                <span className="text-xs tracking-[0.12em] text-sky md:text-sm md:tracking-[0.1em]">
                  {formatEventWhen(e.start, lang)}
                  <span className="md:hidden">{type ? ` · ${type}` : ""}</span>
                </span>
                <span className="t-display text-2xl tracking-[-0.01em] md:text-[32px] md:tracking-[-0.02em]">{e.title}</span>
                <span className="hidden text-sm text-white/70 md:block">
                  {[type, e.host].filter(Boolean).join(" · ")}
                </span>
                <span className="text-sm font-medium md:justify-self-end">{price}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
