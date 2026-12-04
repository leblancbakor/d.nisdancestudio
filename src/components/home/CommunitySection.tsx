import Link from "next/link";
import type { HomePage } from "@/lib/content";
import { Rich } from "@/components/ui/Rich";

// Full-bleed brand-blue block with the giant watermark.
export function CommunitySection({ data }: { data: HomePage["community"] }) {
  const { watermark, script, heading, body, primary, secondary } = data;
  if (!heading) return null;

  return (
    <section
      id="community"
      aria-labelledby="community-title"
      className="relative flex flex-col gap-7 overflow-hidden bg-brand-blue px-gutter py-16 md:gap-12 md:px-gutter-lg md:py-[120px]"
    >
      {watermark ? (
        <span
          aria-hidden="true"
          data-parallax="0.6"
          className="t-display pointer-events-none absolute -right-5 -top-2 select-none whitespace-nowrap text-[160px] font-extrabold leading-[0.8] tracking-[-0.04em] text-ground/[0.14] md:-right-10 md:top-10 md:text-[clamp(200px,22vw,320px)]"
        >
          {watermark}
        </span>
      ) : null}

      {script ? <p data-script className="t-script relative text-[28px] md:text-[40px]">{script}</p> : null}

      <h2
        id="community-title"
        className="t-display relative max-w-[1100px] text-[46px] leading-[0.95] tracking-[-0.03em] text-balance md:text-[clamp(56px,6.1vw,88px)]"
      >
        {heading}
      </h2>

      {body.length ? (
        <div className="relative grid max-w-[1000px] gap-5 text-[15px] leading-[1.55] text-white/85 md:grid-cols-2 md:gap-16 md:text-base">
          {body.map((p, i) => (
            <p key={i}><Rich text={p} /></p>
          ))}
        </div>
      ) : null}

      {primary || secondary ? (
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
          {primary ? (
            <Link href={primary.href} className="btn-light w-full md:w-auto">
              {primary.label}
            </Link>
          ) : null}
          {secondary ? (
            <Link href={secondary.href} className="link-underline self-start md:self-auto md:text-[15px]">
              {secondary.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
