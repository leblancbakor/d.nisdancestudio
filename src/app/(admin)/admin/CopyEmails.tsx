"use client";

import { useState } from "react";

// Copies all addresses, comma-separated, ready to paste into BCC or a mailing tool.
export function CopyEmails({ emails }: { emails: string[] }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(emails.join(", "));
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          window.prompt("Copy the addresses:", emails.join(", "));
        }
      }}
      className="btn-primary px-5 text-sm"
    >
      {done ? "Copied" : `Copy all ${emails.length} emails`}
    </button>
  );
}
