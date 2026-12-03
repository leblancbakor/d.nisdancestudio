"use client";

import { useEffect, useRef, useState } from "react";

type Email = { to: string; subject: string; body: string };

const mailto = ({ to, subject, body }: Email) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;

/**
 * Shown while a form can't be handled online yet: the visitor's email app
 * opens with everything filled in, addressed to the studio. If no email app
 * opens, they can copy the text and the address instead.
 */
export function EmailHandoff({ email, heading, id }: { email: Email; heading?: string; id?: string }) {
  const [copied, setCopied] = useState<"" | "text" | "address">("");
  const opened = useRef(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    if (opened.current) return;
    opened.current = true;
    window.location.href = mailto(email);
  }, [email]);

  const copy = async (what: "text" | "address") => {
    try {
      await navigator.clipboard.writeText(what === "text" ? `${email.subject}\n\n${email.body}` : email.to);
      setCopied(what);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      /* clipboard blocked: the text is on screen to select */
    }
  };

  return (
    <div
      id={id}
      ref={panel}
      tabIndex={-1}
      role="status"
      className="flex scroll-mt-28 flex-col gap-5 border-t border-sky pt-7 outline-none"
    >
      {heading ? <h3 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{heading}</h3> : null}
      <p className="t-display text-xl tracking-[-0.01em] text-sky md:text-2xl">Almost done: send the email</p>
      <p className="text-[15px] leading-[1.6] text-white/85">
        Your email app should open with everything filled in. Just press send and we&apos;ll get back to you.
      </p>

      <a href={mailto(email)} className="btn-light w-full text-center">
        Open email
      </a>

      <div className="flex flex-col gap-3 border border-hairline p-4 text-sm leading-[1.6] tracking-[0.04em] text-white/85">
        <p className="text-xs tracking-[0.12em] text-sky">NO EMAIL APP? SEND THIS TO</p>
        <p className="selectable break-all text-[15px] normal-case text-white">{email.to}</p>
        <pre className="selectable whitespace-pre-wrap font-[inherit] normal-case text-white/80">{`${email.subject}\n\n${email.body}`}</pre>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <button type="button" onClick={() => copy("address")} className="link-underline">
            {copied === "address" ? "Copied" : "Copy address"}
          </button>
          <button type="button" onClick={() => copy("text")} className="link-underline">
            {copied === "text" ? "Copied" : "Copy text"}
          </button>
        </div>
      </div>
    </div>
  );
}
