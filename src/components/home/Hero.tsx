import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/content/types";
import type { HomePage } from "@/lib/content";
import { getI18n } from "@/i18n/server";

type Props = { hero: SiteSettings["hero"]; logoLines: string[]; lineSpacing?: number | null; home: HomePage };

// Full-bleed footage. Desktop: footage + script mark only. Mobile: stacked
// wordmark. The CTA block straddles the hero's bottom edge (top right).
export async function Hero({ hero, logoLines, lineSpacing, home }: Props) {
  const h1Suffix = (await getI18n()).tr.seo.h1Suffix;
  const { heroCta, heroScript } = home;
  const { still, stillMobile, video, videoMobile, darken } = hero;

  return (
    <div data-hero className="relative">
      <div data-hero-sticky>
        <section aria-label="Intro" className="h-screen-svh relative overflow-hidden bg-ground">
          <div data-hero-media className="absolute inset-0 will-change-transform">
            {video ? (
              <video
                className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster={still.src}
                aria-hidden="true"
              >
                {videoMobile ? <source src={videoMobile.mp4} type="video/mp4" media="(max-width: 767px)" /> : null}
                <source src={video.mp4} type="video/mp4" />
              </video>
            ) : (
              <div className="hero-kenburns absolute inset-0">
                {stillMobile ? (
                  <Image
                    src={stillMobile.src}
                    alt={stillMobile.alt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-[50%_30%] md:hidden"
                  />
                ) : null}
                <Image
                  src={still.src}
                  alt={still.alt}
                  fill
                  priority
                  sizes="100vw"
                  className={`object-cover object-[50%_30%] ${stillMobile ? "hidden md:block" : ""}`}
                />
              </div>
            )}
          </div>
          {/* Darkening as a black layer, not a CSS filter: a filter on a playing
              video is redrawn every frame and makes playback stutter. */}
          <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: darken / 100 }} />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.25)_45%,rgba(0,0,0,0.8)_100%)] md:bg-[linear-gradient(180deg,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.7)_100%)]"
          />

          {/* Bottom edge: the footage fades into the page, so there's no hard
              line where the hero ends. */}
          <div aria-hidden="true" className="hero-blend pointer-events-none absolute inset-x-0 bottom-0" />

          {/* Mobile wordmark (desktop: visually hidden, still the page h1). */}
          <h1 className="t-loud absolute inset-x-gutter top-[calc(104px+var(--announce-h,0px))] text-[clamp(60px,21.5vw,84px)] leading-none md:sr-only" style={lineSpacing ? { lineHeight: lineSpacing } : undefined}>
            {/* Spaces between the lines so the heading reads "D.NIS Dance Studio", not "D.NISDANCESTUDIO". */}
            {logoLines.map((l) => (
              <span key={l} className="block">
                {l}{" "}
              </span>
            ))}
            <span className="sr-only">{h1Suffix}</span>
          </h1>

          {heroScript ? (
            <p
              aria-hidden="true"
              data-script
              className="t-script absolute bottom-24 left-gutter-lg hidden origin-bottom-left -rotate-[5deg] text-[48px] md:block"
            >
              {heroScript}
            </p>
          ) : null}
        </section>

        {/* CTA straddles the hero edge: pulled up 70px (mobile) / 90px (desktop). */}
        {heroCta.headingLines.length ? (
          <div className="relative z-10 -mt-[70px] flex flex-col items-end gap-6 px-gutter pb-16 md:-mt-[90px] md:gap-9 md:px-gutter-lg md:pb-6">
            <p data-hero-cta className="t-loud max-w-[11ch] text-right text-[clamp(52px,18.5vw,72px)] leading-none md:max-w-none md:text-[clamp(88px,9.45vw,136px)] md:leading-[0.88]">
              {heroCta.headingLines.map((line, i) => (
                <span key={i} className="md:block">
                  {line}
                  {i < heroCta.headingLines.length - 1 ? " " : null}
                </span>
              ))}
            </p>
            <div className="flex w-full flex-col items-end gap-6 md:w-auto md:flex-row-reverse md:items-center md:gap-10">
              {heroCta.primary ? (
                <Link href={heroCta.primary.href} className="btn-primary w-full md:w-auto">
                  {heroCta.primary.label}
                </Link>
              ) : null}
              {heroCta.secondary ? (
                <Link href={heroCta.secondary.href} className="link-underline md:text-[15px]">
                  {heroCta.secondary.label}
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
      {/* Scroll room for the desktop "pin" (CSS sticky; 0 height on mobile and under reduced motion). */}
      <div data-hero-spacer aria-hidden="true" />
    </div>
  );
}
