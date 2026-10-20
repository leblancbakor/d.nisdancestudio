// Continuous marquee (~40s loop), pauses on hover, static under reduced motion.
export function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null;

  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-7 pr-7 md:gap-12 md:pr-12"
    >
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center gap-7 md:gap-12">
          <span>{item}</span>
          <span aria-hidden="true" className="text-sky">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker group flex h-12 items-center overflow-hidden whitespace-nowrap bg-brand-blue text-xs font-medium tracking-[0.14em] md:h-14 md:text-sm">
      <div className="ticker-track flex w-max group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}
