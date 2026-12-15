"use client";

import { useActionState, useEffect, useState } from "react";
import { FormMessage, Honeypot, NewsletterOptIn, TextField } from "@/components/ui/Field";
import { Select, type SelectOption } from "@/components/ui/Select";
import type { Occurrence } from "@/lib/schedule";
import type { Dict } from "@/i18n/dict";
import type { TrialClassOption } from "@/lib/booking";
import { bookTrial } from "@/server/actions/booking";
import { idle } from "@/server/actions/types";
import { useNoResetSubmit } from "./useNoResetSubmit";
import { Rich } from "@/components/ui/Rich";
import { EmailHandoff } from "./EmailHandoff";
import { GuardianFields } from "./GuardianFields";
import { useT } from "@/i18n/client";

type Copy = { heading?: string; body?: string; submit?: string; success?: string };

export const TRIAL_SELECT_EVENT = "trial:select";

/** Spots left at or below this show as a highlighted "3 spots left". */
const LOW = 3;

const dateOption = (d: Occurrence, tr: Dict): SelectOption => ({
  value: d.date,
  label: d.label,
  sub: d.start,
  disabled: !!d.status,
  ...(d.status === "closed"
    ? { meta: d.note ? `${tr.trial.optNoClass} · ${d.note}` : tr.trial.optNoClass }
    : d.status === "full"
      ? { meta: tr.trial.optFull }
      : typeof d.spotsLeft === "number"
        ? d.spotsLeft <= LOW
          ? { meta: tr.trial.optSpotsLeft(d.spotsLeft), metaTone: "low" as const }
          : { meta: tr.trial.optSpots(d.spotsLeft) }
        : {}),
});

export function TrialForm({ classes, copy, hideHeading = false }: { classes: TrialClassOption[]; copy: Copy; hideHeading?: boolean }) {
  const tr = useT();
  const [state, action, pending] = useActionState(bookTrial, idle);
  const onSubmit = useNoResetSubmit(action);
  const [classSlug, setClassSlug] = useState(state.values?.classSlug || classes[0]?.slug || "");
  const [date, setDate] = useState(state.values?.date ?? "");

  // Preselect from ?class=… (links from other pages) or from the class rows above.
  useEffect(() => {
    const pick = (slug: string | null) => {
      if (slug && classes.some((c) => c.slug === slug)) {
        setClassSlug(slug);
        setDate("");
      }
    };
    // Syncing from the URL after hydration (server render has no query string).
    pick(new URLSearchParams(window.location.search).get("class"));
    const onPick = (e: Event) => pick((e as CustomEvent<string>).detail);
    window.addEventListener(TRIAL_SELECT_EVENT, onPick);
    return () => window.removeEventListener(TRIAL_SELECT_EVENT, onPick);
  }, [classes]);

  const current = classes.find((c) => c.slug === classSlug);
  const dates = current?.dates ?? [];
  const open = dates.filter((d) => !d.status);
  const dateValue = open.some((d) => d.date === date) ? date : (open[0]?.date ?? "");
  const e = state.fieldErrors ?? {};

  if (state.status === "email" && state.email) {
    return <EmailHandoff id="free-trial" heading={copy.heading} email={state.email} />;
  }

  if (state.status === "success") {
    const occ = dates.find((d) => d.date === dateValue);
    return (
      <div id="free-trial" className="flex scroll-mt-28 flex-col gap-5 border-t border-sky pt-7" role="status">
        <h3 className={hideHeading ? "sr-only" : "t-display text-[22px] tracking-[-0.01em] md:text-[28px]"}>{copy.heading}</h3>
        <p className="t-display text-xl tracking-[-0.01em] text-sky md:text-2xl">
          {current?.title}
          {occ ? ` · ${occ.label} · ${occ.start}` : ""}
        </p>
        {copy.success ? <p className="text-[15px] leading-[1.6] text-white/85">{copy.success}</p> : null}
      </div>
    );
  }

  return (
    <form
      id="free-trial"
      action={action}
      onSubmit={onSubmit}
      noValidate
      className="relative flex scroll-mt-28 flex-col gap-5 border-t border-sky pt-7"
      aria-describedby={copy.body && !hideHeading ? "trial-intro" : undefined}
    >
      <h3 className={hideHeading ? "sr-only" : "t-display text-[22px] tracking-[-0.01em] md:text-[28px]"}>{copy.heading}</h3>
      {copy.body && !hideHeading ? (
        <p id="trial-intro" className="text-sm leading-[1.6] text-white/85">
          <Rich text={copy.body} />
        </p>
      ) : null}

      <TextField label={tr.form.name} name="name" autoComplete="name" placeholder={tr.form.namePh} required defaultValue={state.values?.name} error={e.name} />
      <TextField label={tr.form.email} name="email" type="email" autoComplete="email" placeholder="you@email.com" required defaultValue={state.values?.email} error={e.email} />
      <TextField
        label={tr.form.phoneWa}
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="+31 6 12345678"
        required
        defaultValue={state.values?.phone}
        error={e.phone}
      />
      <GuardianFields values={state.values} errors={e} />
      <Select
        label={tr.trial.class}
        name="classSlug"
        value={classSlug}
        onChange={(v) => {
          setClassSlug(v);
          setDate("");
        }}
        options={classes.map((c) => ({ value: c.slug, label: c.title, sub: c.label.replace(`${c.title} · `, "") }))}
        error={e.classSlug}
      />
      {open.length ? (
        <Select
          label={tr.trial.date}
          name="date"
          value={dateValue}
          onChange={setDate}
          options={dates.map((d) => dateOption(d, tr))}
          error={e.date}
        />
      ) : (
        <p className="text-sm text-white/85">{tr.trial.noDates}</p>
      )}

      <NewsletterOptIn />
      <Honeypot />
      <FormMessage status={state.status} message={state.message} />
      <button type="submit" disabled={pending || !open.length} className="btn-light mt-2 w-full disabled:opacity-60">
        {pending ? tr.form.booking : copy.submit}
      </button>
    </form>
  );
}
