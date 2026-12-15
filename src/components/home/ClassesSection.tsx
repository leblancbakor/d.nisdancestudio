import Link from "next/link";
import { CmsImage } from "@/components/ui/CmsImage";
import { HoverVideo } from "@/components/ui/HoverVideo";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { NavLink } from "@/content/types";
import type { DanceClass } from "@/lib/content";
import { getI18n } from "@/i18n/server";
import { timeRange, weekdayName } from "@/lib/format";
import { resolveImage } from "@/lib/images";

type Props = { title: string; link: NavLink | null; classes: DanceClass[] };

// Photo tiles: 3-up grid on desktop, swipe strip on mobile.
export async function ClassesSection({ title, link, classes }: Props) {
  if (!classes.length) return null;
  const { lang, tr, href: toLang } = await getI18n();

  return (
    <section
      id="classes"
      aria-labelledby="classes-title"
      className="flex flex-col gap-6 pb-[72px] pt-6 md:gap-10 md:px-gutter-lg md:pb-[120px] md:pt-10"
    >
      <SectionHeader id="classes-title" title={title} link={link} className="px-gutter md:px-0" />

      <ul data-stagger className="no-scrollbar flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
        {classes.map((c) => {
          const slot = c.slots[0];
          const href = toLang(`/classes#${c.slug}`);
          return (
            <li key={c._id} className="w-[260px] shrink-0 snap-start md:w-auto">
              <Link
                href={href}
                className="group relative flex h-[380px] flex-col justify-end gap-1.5 overflow-hidden bg-surface p-5 hover:text-white md:h-[clamp(420px,39vw,560px)] md:gap-2 md:p-7"
              >
                <CmsImage
                  image={resolveImage(c.image, tr.alt.danceClass(c.title))}
                  sizes="(min-width: 768px) 33vw, 260px"
                  position="50% 40%"
                  className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                />
                <HoverVideo src={c.previewUrl} position="50% 40%" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0)_45%,rgba(10,10,10,0.88)_100%)]"
                />
                {slot ? (
                  <p className="relative text-xs tracking-[0.12em] text-sky md:text-[13px]">
                    <span className="md:hidden">{weekdayName(slot.weekday, true, lang)}</span>
                    <span className="hidden md:inline">{weekdayName(slot.weekday, false, lang)}</span>
                    {" · "}
                    {timeRange(slot.start, slot.end)}
                  </p>
                ) : null}
                <h3 className="t-display relative text-2xl tracking-[-0.01em] md:text-[32px]">
                  <span className="md:hidden">{c.shortTitle || c.title}</span>
                  <span className="hidden md:inline">{c.title}</span>
                </h3>
                <p className="relative text-[13px] text-muted md:text-sm">
                  {c.levelLabel}
                  {c.tagline ? <span className="hidden md:inline"> · {c.tagline}</span> : null}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      {link ? (
        <Link href={link.href} className="link-underline mx-gutter self-start md:hidden">
          {link.label}
        </Link>
      ) : null}
    </section>
  );
}
