import { Rich } from "@/components/ui/Rich";
type Props = { headingLines: string[]; body: string[] };

export function Positioning({ headingLines, body }: Props) {
  if (!headingLines.length && !body.length) return null;
  return (
    <section className="flex max-w-[1200px] flex-col gap-7 px-gutter py-[72px] md:gap-14 md:px-gutter-lg md:py-[120px]">
      {headingLines.length ? (
        <h2 data-lines className="t-display text-[38px] leading-[0.98] tracking-[-0.03em] text-balance md:text-[clamp(48px,5vw,72px)]">
          {headingLines.map((line, i) => (
            <span key={i} className="md:block">
              {line}
              {i < headingLines.length - 1 ? " " : null}
            </span>
          ))}
        </h2>
      ) : null}
      {body.length ? (
        <div data-reveal className="grid max-w-[1000px] gap-7 text-[15px] leading-[1.55] text-muted md:grid-cols-2 md:gap-16 md:text-base">
          {body.map((p, i) => (
            <p key={i}><Rich text={p} /></p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
