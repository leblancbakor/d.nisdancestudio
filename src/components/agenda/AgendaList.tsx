"use client";

import { useState } from "react";
import { EVENT_TYPES, type EventType } from "@/content/event-types";
import { useLang, useT } from "@/i18n/client";
import type { AgendaEvent } from "@/lib/agenda";
import { eventDateParts, formatPrice } from "@/lib/format";
import { Rich } from "@/components/ui/Rich";

type Props = { events: AgendaEvent[]; allLabel: string; emptyText: string; ticketsLabel: string; freeLabel: string };

export function AgendaList({ events, allLabel, emptyText, ticketsLabel, freeLabel }: Props) {
  const lang = useLang();
  const tr = useT();
  const [filter, setFilter] = useState<EventType | "all">("all");
  const shown = filter === "all" ? events : events.filter((e) => e.type === filter);
  const filters = [{ value: "all" as const, label: allLabel }, ...EVENT_TYPES.map((t) => ({ value: t.value, label: tr.agenda.types[t.value] ?? t.plural }))];

  return (
    <>
      <div
        role="group"
        aria-label={tr.agenda.filter}
        className="no-scrollbar flex gap-2.5 overflow-x-auto whitespace-nowrap px-gutter pb-8 text-xs tracking-[0.1em] md:gap-3 md:px-gutter-lg md:pb-10 md:text-[13px]"
      >
        {filters.map((f) => {
          const on = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f.value)}
              className={`flex h-10 shrink-0 cursor-pointer items-center px-4 transition-colors md:px-[18px] ${
                on ? "bg-sky font-semibold text-ground" : "border border-white/35 hover:border-white"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div id="list" aria-live="polite" className="px-gutter pb-[72px] md:px-gutter-lg md:pb-[120px]">
        {shown.length ? (
          <ul className="border-b border-hairline">
            {shown.map((e) => {
              const { day, rest } = eventDateParts(e.start, lang);
              const meta = [e.type ? tr.agenda.type[e.type] : "", e.host, e.venue].filter(Boolean).join(" · ");
              const cta = e.price ? `${ticketsLabel} ${formatPrice(e.price, lang)}`.trim() : freeLabel;
              const ctaClass = `inline-flex min-h-11 items-center self-start px-5 text-[13px] font-semibold tracking-[0.08em] md:h-12 md:justify-self-end md:px-[22px] md:text-sm ${
                e.price ? "bg-sky text-ground hover:bg-white" : "border border-white"
              }`;
              return (
                <li key={e.id} id={e.anchor} className="scroll-mt-28 border-t border-hairline">
                  <article className="flex flex-col gap-3 py-7 md:grid md:grid-cols-[180px_1fr_minmax(0,320px)_180px] md:items-center md:gap-8 md:py-9">
                    <p className="flex items-baseline gap-3.5 md:flex-col md:items-start md:gap-1">
                      <span className="t-display text-4xl tracking-[-0.02em] md:text-[44px] md:tracking-[-0.03em]">{day}</span>
                      <span className="text-xs tracking-[0.12em] text-sky md:text-[13px]">{rest}</span>
                    </p>
                    <div className="flex flex-col gap-2">
                      <h3 className="t-display text-[22px] tracking-[-0.02em] md:text-[32px]">{e.title}</h3>
                      {meta ? <p className="text-[13px] text-white/70 md:text-sm">{meta}</p> : null}
                    </div>
                    <p className="text-sm leading-[1.55] text-white/70 md:leading-[1.6]"><Rich text={e.summary} /></p>
                    {e.ticketUrl ? (
                      <a href={e.ticketUrl} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                        {cta}
                        <span className="sr-only">: {e.title}</span>
                      </a>
                    ) : (
                      <span className="text-sm font-medium tracking-[0.08em] md:justify-self-end">{cta}</span>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="border-y border-hairline py-10 text-[15px] text-muted">{emptyText}</p>
        )}
      </div>
    </>
  );
}
