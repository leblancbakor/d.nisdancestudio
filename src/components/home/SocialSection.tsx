import Image from "next/image";
import type { SocialLinks } from "@/content/types";
import { isExternalImage, type ResolvedImage } from "@/lib/images";

type Props = { heading: string; social: SocialLinks; photos: (ResolvedImage & { href?: string })[] };

// Newest Instagram posts when the feed is connected, otherwise the CMS photos.
export function SocialSection({ heading, social, photos }: Props) {
  if (!heading && !photos.length) return null;

  const links = [
    social.instagram && { label: "Instagram", href: social.instagram },
    social.tiktok && { label: "TikTok", href: social.tiktok },
    social.spotify && { label: "Spotify", href: social.spotify },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <section aria-labelledby="social-title" className="flex flex-col gap-5 px-gutter pb-[72px] md:gap-8 md:px-gutter-lg md:pb-[120px] md:pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <h2 id="social-title" className="t-display text-xl md:text-[40px]">
          {heading}
        </h2>
        {links.length ? (
          <ul className="flex gap-3.5 text-xs font-medium tracking-[0.08em] md:gap-6 md:text-sm">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="md:link-underline">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {photos.length ? (
        <ul data-stagger className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {photos.slice(0, 4).map((p, i) => (
            <li key={i} className="relative h-[220px] overflow-hidden bg-surface md:h-[clamp(280px,28vw,400px)]">
              <a
                href={p.href ?? social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={p.alt ? `${p.alt} (Instagram)` : "View on Instagram"}
                className="group absolute inset-0"
              >
                <Image
                  src={p.src}
                  alt=""
                  fill
                  unoptimized={isExternalImage(p.src)}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  style={{ objectPosition: p.position ?? "50% 50%" }}
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
