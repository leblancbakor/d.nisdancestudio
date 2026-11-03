import Link from "next/link";
import type { NavLink } from "@/content/types";

export type ClosingData = {
  kicker?: string;
  headingLines: string[];
  primary: NavLink | null;
  secondary: NavLink | null;
};

// Page-closing call to action: the page's single Anton line.
export function Closing({ data }: { data: ClosingData | null }) {
  if (!data || !data.headingLines.length) return null;
  const lines = data.kicker ? [data.kicker, ...data.headingLines] : data.headingLines;

  return (
    <section className="flex flex-col gap-7 px-gutter py-[72px] md:flex-row md:items-end md:justify-between md:gap-16 md:px-gutter-lg md:pb-[120px] md:pt-0">
      <p data-reveal className="t-loud text-[clamp(52px,18.5vw,72px)] leading-[0.9] md:text-[clamp(72px,7.8vw,112px)] md:leading-[0.88]">
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
          </span>
        ))}
      </p>
      {data.primary || data.secondary ? (
        <div className="flex flex-col gap-7 md:flex-row-reverse md:items-center md:gap-10 md:pb-3">
          {data.primary ? (
            <Link href={data.primary.href} className="btn-primary w-full md:w-auto">
              {data.primary.label}
            </Link>
          ) : null}
          {data.secondary ? (
            <Link href={data.secondary.href} className="link-underline self-start md:self-auto md:text-[15px]">
              {data.secondary.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
