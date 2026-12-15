"use client";

import { useEffect, useRef } from "react";

/**
 * Spotify's own player for a playlist, album or song link. It reads the
 * playlist live from Spotify, so changes made in Spotify show up here with no
 * work on the site. Returns nothing for links it does not recognise.
 *
 * Players are made through Spotify's iFrame API so the page knows when one
 * starts: starting a player pauses every other player on the page.
 */
const SPOTIFY = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]{10,40})/;

const parse = (url?: string | null) => {
  const m = url?.match(SPOTIFY);
  return m ? { type: m[1], id: m[2] } : null;
};

type Controller = {
  addListener: (event: "playback_update", cb: (e: { data: { isPaused: boolean } }) => void) => void;
  pause: () => void;
  destroy: () => void;
};
type IFrameAPI = {
  createController: (el: HTMLElement, options: { uri: string; width: string; height: number }, cb: (c: Controller) => void) => void;
};
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | null = null;
function loadApi() {
  apiPromise ??= new Promise<IFrameAPI>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      apiPromise = null;
      reject(new Error("Spotify iFrame API did not load"));
    };
    document.body.appendChild(script);
  });
  return apiPromise;
}

/** Every player on the page; the one that starts pauses the rest. */
const players = new Set<Controller>();

export function SpotifyEmbed({ url, title, compact = false, className = "" }: { url?: string | null; title: string; compact?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const item = parse(url);
  const height = compact ? 152 : 452;
  const type = item?.type;
  const id = item?.id;

  useEffect(() => {
    const box = ref.current;
    if (!box || !type || !id) return;
    let controller: Controller | null = null;
    let cancelled = false;

    // The API swaps this node for its iframe, so React never owns it.
    const slot = document.createElement("div");
    box.appendChild(slot);

    // Plain embed if the API can't load (blocked script, offline): it still plays, just without pausing the others.
    const fallback = () => {
      if (cancelled) return;
      const frame = document.createElement("iframe");
      frame.src = `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
      frame.title = title;
      frame.height = String(height);
      frame.loading = "lazy";
      frame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      frame.className = "block w-full border-0";
      box.replaceChildren(frame);
    };

    const create = () =>
      loadApi()
        .then((api) => {
          if (cancelled) return;
          api.createController(slot, { uri: `spotify:${type}:${id}`, width: "100%", height }, (c) => {
            if (cancelled) return c.destroy();
            controller = c;
            players.add(c);
            box.querySelector("iframe")?.setAttribute("title", title);
            c.addListener("playback_update", (e) => {
              if (e.data.isPaused) return;
              players.forEach((other) => other !== c && other.pause());
            });
          });
        })
        .catch(fallback);

    // Load only when the player comes near the screen.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          create();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(box);

    return () => {
      cancelled = true;
      io.disconnect();
      if (controller) {
        players.delete(controller);
        controller.destroy();
      }
      box.replaceChildren();
    };
  }, [type, id, height, title]);

  if (!item) return null;
  return <div ref={ref} style={{ height }} className={`w-full overflow-hidden rounded-xl bg-surface ${className}`} />;
}
