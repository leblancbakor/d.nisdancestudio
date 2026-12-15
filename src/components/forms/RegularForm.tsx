"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { FormMessage, Honeypot, NewsletterOptIn, TextField } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { formatPrice } from "@/lib/format";
import { startCheckout } from "@/server/actions/booking";
import { idle } from "@/server/actions/types";
import { useNoResetSubmit } from "./useNoResetSubmit";
import { Rich } from "@/components/ui/Rich";
import { EmailHandoff } from "./EmailHandoff";
import { GuardianFields } from "./GuardianFields";

export type PlanOption = {
  sku: string;
  title: string;
  price: number;
  unitShort?: string;
  kind: "monthly" | "pass" | "single";
  classesPerWeek?: number | null;
};

type Copy = { heading?: string; body?: string; submit?: string; success?: string };

const need = (p?: PlanOption) =>
  !p ? null : p.kind === "monthly" ? (p.classesPerWeek ?? null) : p.kind === "single" ? 1 : null;

export function RegularForm({
  plans,
  classes,
  copy,
  paymentsOnline = true,
  hideHeading = false,
}: {
  plans: PlanOption[];
  classes: { slug: string; label: string }[];
  copy: Copy;
  /** False until Mollie is live: sign-ups go to the studio by email and payment is arranged afterwards. */
  paymentsOnline?: boolean;
  /** The heading is shown on the choice card above instead (kept for screen readers). */
  hideHeading?: boolean;
}) {
  const [state, action, pending] = useActionState(startCheckout, idle);
  const onSubmit = useNoResetSubmit(action);
  const [sku, setSku] = useState(state.values?.plan || plans[0]?.sku || "");
  const [picked, setPicked] = useState<string[]>([]);
  const groupId = useId();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("plan");
    // Syncing from the URL after hydration (server render has no query string).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p && plans.some((x) => x.sku === p)) setSku(p);
  }, [plans]);

  const plan = plans.find((p) => p.sku === sku);
  const count = need(plan);
  const e = state.fieldErrors ?? {};

  const toggle = (slug: string) =>
    setPicked((cur) => {
      if (cur.includes(slug)) return cur.filter((s) => s !== slug);
      // At the limit: replace the oldest pick, so a tap always does something.
      const next = [...cur, slug];
      return count !== null && next.length > count ? next.slice(next.length - count) : next;
    });

  if (state.status === "email" && state.email) {
    return <EmailHandoff heading={copy.heading} email={state.email} />;
  }

  if (state.status === "success") {
    return (
      <div className="flex flex-col gap-5 border-t border-sky pt-7" role="status">
        <h3 className={hideHeading ? "sr-only" : "t-display text-[22px] tracking-[-0.01em] md:text-[28px]"}>{copy.heading}</h3>
        <p className="t-display text-xl tracking-[-0.01em] text-sky md:text-2xl">You&apos;re signed up</p>
        <p className="text-[15px] leading-[1.6] text-white/85">
          {copy.success || "Thanks! We'll email you the payment details soon. See you in class."}
        </p>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="relative flex flex-col gap-5 border-t border-sky pt-7">
      <h3 className={hideHeading ? "sr-only" : "t-display text-[22px] tracking-[-0.01em] md:text-[28px]"}>{copy.heading}</h3>
      {copy.body && !hideHeading ? <p className="text-sm leading-[1.6] text-white/85"><Rich text={copy.body} /></p> : null}

      <Select
        label="Plan"
        name="plan"
        value={sku}
        onChange={(v) => {
          setSku(v);
          setPicked([]);
        }}
        options={plans.map((p) => ({
          value: p.sku,
          label: p.title,
          meta: `${formatPrice(p.price)}${p.unitShort ? ` ${p.unitShort}` : ""}`,
        }))}
        error={e.plan}
      />

      {count !== null ? (
        <fieldset className="flex flex-col gap-2.5" aria-describedby={`${groupId}-hint`}>
          <legend className="mb-2 text-xs tracking-[0.12em] text-sky">Classes</legend>
          <p id={`${groupId}-hint`} className={`-mt-1 mb-1 text-xs tracking-[0.06em] ${e.classes ? "text-[#ffb4a8]" : "text-white/60"}`}>
            {e.classes ?? (count === 1 ? "Pick 1 class" : `Pick ${count} classes`)}
          </p>
          {classes.map((c) => (
            <label key={c.slug} className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] tracking-[0.04em]">
              <input
                type="checkbox"
                name="classes"
                value={c.slug}
                checked={picked.includes(c.slug)}
                onChange={() => toggle(c.slug)}
                className="h-[18px] w-[18px] accent-sky"
              />
              {c.label}
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="text-sm tracking-[0.04em] text-white/85">
          {plan?.kind === "pass" ? "Use your pass for any class." : "All classes included."}
        </p>
      )}

      <TextField label="Name" name="name" autoComplete="name" placeholder="Your name" required defaultValue={state.values?.name} error={e.name} />
      <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="you@email.com" required defaultValue={state.values?.email} error={e.email} />
      <TextField label="Phone (WhatsApp)" name="phone" type="tel" autoComplete="tel" placeholder="+31 6 12345678" required defaultValue={state.values?.phone} error={e.phone} />
      <GuardianFields values={state.values} errors={e} />

      {!paymentsOnline ? (
        <p className="text-sm leading-[1.5] tracking-[0.04em] text-white/70">
          No payment now: we&apos;ll email you the payment details after you sign up.
        </p>
      ) : plan?.kind === "monthly" ? (
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-[1.5] tracking-[0.04em] text-white/85">
          <input type="checkbox" name="consent" className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-sky" aria-invalid={e.consent ? true : undefined} />
          <span>
            I pay the first month by iDEAL and agree to a monthly direct debit of {formatPrice(plan.price)} until I cancel.
            {e.consent ? <span className="mt-1 block text-xs text-[#ffb4a8]">{e.consent}</span> : null}
          </span>
        </label>
      ) : null}

      <NewsletterOptIn />

      <Honeypot />
      <FormMessage status={state.status} message={state.message} />
      <button type="submit" disabled={pending} className="btn-light mt-2 w-full disabled:opacity-60">
        {pending ? (paymentsOnline ? "Going to iDEAL…" : "Sending…") : paymentsOnline ? copy.submit : "Sign up"}
      </button>
    </form>
  );
}
