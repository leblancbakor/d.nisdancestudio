import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { NavLink } from "@/content/types";
import type { ScheduleSlot } from "@/lib/content";
import { timeRange } from "@/lib/format";
import { getI18n } from "@/i18n/server";

type Props = { title: string; link: NavLink | null; rowCta: string; slots: ScheduleSlot[] };

// Hairline rows. Each row books a trial for that class.
export async function ScheduleSection({ title, link, rowCta, slots }: Props) {
  const { href: toLang } = await getI18n();
  const rows = slots.filter((s) => s.danceClass);
  if (!rows.length) return null;

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-title"
      className="flex scroll-mt-24 flex-col gap-6 px-gutter pb-[72px] pt-6 md:gap-10 md:px-gutter-lg md:pb-[120px] md:pt-10"
    >
      <SectionHeader id="schedule-title" title={title} link={link} />

      <ul className="border-b border-hairline">
        {rows.map((s) => {
          const c = s.danceClass!;
          return (
            <li key={s._id} className="border-t border-hairline">
              <Link
                href={toLang(`/classes?class=${c.slug}#free-trial`)}
                className="row-nudge flex flex-col gap-1 py-4 md:grid md:h-[72px] md:grid-cols-[200px_1fr_260px_160px] md:items-center md:gap-6 md:py-0 md:text-base"
              >
                <span className="text-xs tracking-[0.12em] text-sky md:text-base md:font-semibold md:tracking-[0.03em] md:text-white">
                  {timeRange(s.start, s.end)}
                </span>
                <span className="text-[17px] md:text-base">
                  {c.title}
                  {c.levelLabel ? <span className="md:hidden"> · {c.levelLabel}</span> : null}
                </span>
                <span className="hidden text-white/70 md:block">{c.levelLabel}</span>
                {rowCta ? (
                  <span className="hidden justify-self-end text-sm font-medium text-sky md:block">{rowCta}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
