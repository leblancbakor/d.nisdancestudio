"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Reports each page view to /api/track (cookieless stats in /admin). */
export function PageViews() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    // Source only matters for the first page of a visit. A ?utm_source= (or
    // ?ref=) label on the link wins over the referrer, because apps like
    // Instagram, TikTok and WhatsApp often don't send one.
    let referrer = "";
    let source = "";
    if (first.current) {
      const q = new URLSearchParams(window.location.search);
      source = q.get("utm_source") || q.get("ref") || q.get("source") || "";
      referrer = document.referrer;
    }
    first.current = false;
    const body = JSON.stringify({ path: pathname, referrer, source });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) {
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  }, [pathname]);
  return null;
}
