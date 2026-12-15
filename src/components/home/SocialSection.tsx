import { FadeImage } from "@/components/ui/FadeImage";
import { getI18n } from "@/i18n/server";
import type { SocialLinks } from "@/content/types";
import { isExternalImage, type ResolvedImage } from "@/lib/images";
import type { TikTokVideo } from "@/lib/tiktok";

type Props = { heading: string; social: SocialLinks; photos: (ResolvedImage & { href?: string })[]; tiktok?: TikTokVideo[] };

// Newest Instagram posts when the feed is connected, otherwise the CMS photos.
// TikTok row underneath: videos linked in the CMS, portrait tiles.
export async function SocialSection({ heading, social, photos, tiktok = [] }: Props) {
  const { tr } = await getI18n();
  if (!heading && !photos.length && !tiktok.length) return null;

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
                aria-label={p.alt ? `${p.alt} (Instagram)` : tr.alt.viewInstagram}
                className="group absolute inset-0"
              >
                <FadeImage
                  src={p.src}
                  alt={p.alt || tr.alt.social}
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

      {tiktok.length ? (
        <div className="flex flex-col gap-3 pt-4 md:gap-4 md:pt-6">
          <p className="text-xs font-medium tracking-[0.12em] text-sky md:text-[13px]">TIKTOK</p>
          <ul data-stagger className="no-scrollbar -mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-2 overflow-x-auto px-gutter md:mx-0 md:grid md:grid-cols-4 md:gap-3 md:overflow-visible md:px-0">
            {tiktok.map((v) => (
              <li key={v.url} className="relative aspect-[9/16] w-[46vw] shrink-0 snap-start overflow-hidden bg-surface md:w-auto">
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={v.title ? `${v.title} (TikTok)` : tr.alt.watchTiktok}
                  className="group absolute inset-0"
                >
                  <FadeImage
                    src={v.thumb}
                    alt={v.title || tr.alt.tiktok}
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 25vw, 46vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_55%,rgba(0,0,0,0.7)_100%)]" />
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"
                  >
                    <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-white"><path d="M8 5v14l11-7z" /></svg>
                  </span>
                  {v.title ? (
                    <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-xs leading-[1.4] text-white/90 md:inset-x-4 md:bottom-4 md:text-[13px]">{v.title}</span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
