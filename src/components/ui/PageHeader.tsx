import { Rich } from "@/components/ui/Rich";
type Props = {
  title: string;
  script?: string;
  /** Right column on desktop, below on mobile (intro text or links). */
  aside?: React.ReactNode;
  /** Script line above the title (Community) instead of below. */
  scriptFirst?: boolean;
  titleClassName?: string;
};

export function PageHeader({ title, script, aside, scriptFirst, titleClassName = "" }: Props) {
  const scriptEl = script ? (
    <p data-script className="t-script self-start text-[26px] md:text-[40px]">
      {script}
    </p>
  ) : null;

  return (
    <header className="pt-header">
      <div className="flex flex-col gap-4 px-gutter pb-10 pt-10 md:flex-row md:items-end md:justify-between md:gap-16 md:px-gutter-lg md:pb-16 md:pt-20">
        <div className="flex flex-col gap-4 md:gap-6">
          {scriptFirst ? scriptEl : null}
          <h1
            className={`t-display text-[46px] leading-[0.95] tracking-[-0.04em] text-balance md:text-[clamp(72px,8.9vw,128px)] md:leading-[0.9] ${titleClassName}`}
          >
            {title}
          </h1>
          {scriptFirst ? null : scriptEl}
        </div>
        {aside ? <div className="md:max-w-[420px] md:shrink-0 md:pb-3">{aside}</div> : null}
      </div>
    </header>
  );
}

export function Intro({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="flex flex-col gap-4 text-[15px] leading-[1.55] text-muted md:leading-[1.6]">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}><Rich text={p} /></p>
      ))}
    </div>
  );
}
