"use client";

import { TRIAL_SELECT_EVENT } from "./TrialForm";

// "Book your free trial" next to a class: jumps to the form with that class picked.
export function TrialLink({ slug, children, className }: { slug: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href="#free-trial"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent(TRIAL_SELECT_EVENT, { detail: slug }))}
    >
      {children}
    </a>
  );
}
