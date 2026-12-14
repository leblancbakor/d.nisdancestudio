/**
 * Spotify's own player for a playlist, album or song link. It reads the
 * playlist live from Spotify, so changes made in Spotify show up here with no
 * work on the site. Returns nothing for links it does not recognise.
 */
const SPOTIFY = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]{10,40})/;

export function spotifyEmbedUrl(url?: string | null) {
  const m = url?.match(SPOTIFY);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : null;
}

export function SpotifyEmbed({ url, title, compact = false, className = "" }: { url?: string | null; title: string; compact?: boolean; className?: string }) {
  const src = spotifyEmbedUrl(url);
  if (!src) return null;
  return (
    <iframe
      src={src}
      title={title}
      height={compact ? 152 : 452}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      className={`block w-full rounded-xl border-0 bg-surface ${className}`}
    />
  );
}
