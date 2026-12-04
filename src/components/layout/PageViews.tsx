"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Reports each page view to /api/track (cookieless stats in /admin). */
export function PageViews() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    // The referrer only matters for the first page of a visit.
    const referrer = first.current ? document.referrer : "";
    first.current = false;
    const body = JSON.stringify({ path: pathname, referrer });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) {
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  }, [pathname]);
  return null;
}
