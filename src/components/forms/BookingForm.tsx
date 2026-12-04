"use client";

import { useActionState, useState } from "react";
import { FormMessage, Honeypot, SelectField, TextArea, TextField } from "@/components/ui/Field";
import { Rich } from "@/components/ui/Rich";
import { requestBooking } from "@/server/actions/bookUs";
import { idle } from "@/server/actions/types";
import { EmailHandoff } from "./EmailHandoff";
import { useNoResetSubmit } from "./useNoResetSubmit";

type Copy = { heading: string; body: string; submit: string; success: string };

const BUDGETS = ["Not sure yet", "Under €250", "€250 to €500", "€500 to €1,000", "Over €1,000"];

export function BookingForm({ copy, services }: { copy: Copy; services: string[] }) {
  const [state, action, pending] = useActionState(requestBooking, idle);
  const onSubmit = useNoResetSubmit(action);
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const [where, setWhere] = useState(v.where || "yours");

  if (state.status === "email" && state.email) {
    return <EmailHandoff id="request" heading={copy.heading} email={state.email} />;
  }
  if (state.status === "success") {
    return (
      <div id="request" className="flex scroll-mt-28 flex-col gap-4 border-t border-sky pt-7" role="status">
        <h2 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{copy.heading}</h2>
        <p className="text-[15px] leading-[1.6] text-white/85">{copy.success}</p>
      </div>
    );
  }

  const types = [...services, "Something else"].map((t) => ({ value: t, label: t }));

  return (
    <form id="request" action={action} onSubmit={onSubmit} noValidate className="relative flex scroll-mt-28 flex-col gap-5 border-t border-sky pt-7">
      <h2 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{copy.heading}</h2>
      {copy.body ? (
        <p className="text-[15px] leading-[1.6] text-white/80">
          <Rich text={copy.body} />
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <TextField label="Name" name="name" autoComplete="name" placeholder="Your name" required defaultValue={v.name} error={e.name} />
        <TextField label="Organisation" name="organisation" autoComplete="organization" placeholder="Festival, school, company… (optional)" defaultValue={v.organisation} error={e.organisation} />
        <TextField label="Email" name="email" type="email" autoComplete="email" placeholder="you@email.com" required defaultValue={v.email} error={e.email} />
        <TextField label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="Optional" defaultValue={v.phone} error={e.phone} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <SelectField label="What for?" name="type" options={[{ value: "", label: "Choose…" }, ...types]} required defaultValue={v.type} error={e.type} />
        <TextField label="When" name="date" placeholder="A date, or e.g. “spring 2027”" defaultValue={v.date} error={e.date} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs tracking-[0.12em] text-sky">Where</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ["yours", "At your location"],
            ["studio", "At our studio in Leeuwarden"],
          ].map(([value, label]) => (
            <label
              key={value}
              className={`flex min-h-[52px] cursor-pointer items-center gap-3 border px-4 text-[15px] tracking-[0.04em] transition-colors ${
                where === value ? "border-sky text-white" : "border-white/35 text-white/80 hover:border-white/60"
              }`}
            >
              <input type="radio" name="where" value={value} checked={where === value} onChange={() => setWhere(value)} className="accent-[#8dd3ff]" />
              {label}
            </label>
          ))}
        </div>
        {e.where ? <p className="text-xs tracking-[0.06em] text-[#ffb4a8]">{e.where}</p> : null}
      </fieldset>
      {where === "yours" ? (
        <TextField label="Location" name="location" placeholder="Venue and city" required defaultValue={v.location} error={e.location} />
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <TextField label="Group size / audience" name="audience" placeholder="e.g. 20 dancers, 500 visitors" defaultValue={v.audience} error={e.audience} />
        <SelectField label="Budget" name="budget" options={BUDGETS.map((b) => ({ value: b, label: b }))} defaultValue={v.budget || BUDGETS[0]} error={e.budget} />
      </div>

      <TextArea
        label="Tell us about it"
        name="message"
        placeholder="The event, the vibe, how long, styles you'd like, anything we should know"
        required
        defaultValue={v.message}
        error={e.message}
      />
      <Honeypot />
      <FormMessage status={state.status} message={state.message} />
      <button type="submit" disabled={pending} className="btn-primary mt-2 w-full disabled:opacity-60 md:w-auto md:self-start">
        {pending ? "Sending…" : copy.submit}
      </button>
    </form>
  );
}
