"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/client";

// Subscribe to the studio feed (/agenda.ics): new events show up by themselves.
export function AddToCalendar({ label, siteUrl }: { label: string; siteUrl: string }) {
  const tr = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const feed = `${siteUrl}/agenda.ics`;
  const webcal = feed.replace(/^https?:/, "webcal:");

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const items = [
    { label: tr.agenda.google, href: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}` },
    { label: "Apple / Outlook", href: webcal },
    { label: tr.agenda.download, href: "/agenda.ics", download: true },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="link-underline cursor-pointer"
      >
        {label}
      </button>
      {open ? (
        <ul className="absolute left-0 top-full z-20 mt-3 min-w-[220px] border border-white/25 bg-ground py-2 md:left-auto md:right-0">
          {items.map((i) => (
            <li key={i.label}>
              <a
                href={i.href}
                {...(i.download ? { download: "dnis-dance-studio.ics" } : { target: "_blank", rel: "noopener noreferrer" })}
                className="flex min-h-11 items-center px-4 text-sm tracking-[0.08em] hover:bg-white/5"
                onClick={() => setOpen(false)}
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
