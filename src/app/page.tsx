import Image from "next/image";
import { getSiteSettings } from "@/lib/content";

// Scaffold hero so the transparent nav and overlay can be checked.
// The real home page (hero video, CTA straddle, ticker, sections) is step 3.
export default async function Home() {
  const { hero, logoLines } = await getSiteSettings();

  return (
    <section aria-label="Intro" className="h-screen-svh relative overflow-hidden">
      <Image
        src={hero.still.src}
        alt={hero.still.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-[50%_30%] brightness-[0.55]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.25)_45%,rgba(0,0,0,0.8)_100%)] md:bg-[linear-gradient(180deg,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.7)_100%)]"
      />
      {/* Mobile only: stacked wordmark. Desktop hero is footage only. */}
      <h1 className="t-loud absolute inset-x-gutter top-[104px] text-[84px] leading-none md:sr-only">
        {logoLines.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </h1>
    </section>
  );
}
