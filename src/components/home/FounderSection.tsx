import Link from "next/link";
import { CmsImage } from "@/components/ui/CmsImage";
import type { HomePage } from "@/lib/content";
import { Rich } from "@/components/ui/Rich";

export function FounderSection({ data }: { data: HomePage["founder"] }) {
  if (!data) return null;
  const { name, label, portrait, teaser, link } = data;

  return (
    <section
      id="about"
      aria-labelledby="founder-title"
      className="flex flex-col gap-5 px-gutter py-[72px] md:grid md:grid-cols-[5fr_7fr] md:items-end md:gap-20 md:px-gutter-lg md:py-[120px]"
    >
      <div data-parallax="0.85" className="relative h-[440px] overflow-hidden bg-surface md:h-[clamp(480px,43vw,620px)]">
        <CmsImage image={portrait} sizes="(min-width: 768px) 40vw, 100vw" position="50% 20%" />
      </div>
      <div className="flex flex-col gap-5 md:gap-7 md:pb-6">
        {label ? <p className="text-xs tracking-[0.14em] text-sky md:text-[13px]">{label}</p> : null}
        <h2 id="founder-title" className="t-display text-[34px] leading-[0.98] tracking-[-0.03em] md:text-[56px]">
          {name}
        </h2>
        {teaser ? <p className="max-w-[560px] text-[15px] leading-[1.55] text-muted md:text-base"><Rich text={teaser} /></p> : null}
        {link ? (
          <Link href={link.href} className="link-underline self-start">
            {link.label}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
