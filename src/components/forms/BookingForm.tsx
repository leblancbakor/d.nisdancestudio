"use client";

import { useActionState, useState } from "react";
import { FormMessage, Honeypot, TextArea, TextField } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Rich } from "@/components/ui/Rich";
import { requestBooking } from "@/server/actions/bookUs";
import { idle } from "@/server/actions/types";
import { EmailHandoff } from "./EmailHandoff";
import { useT } from "@/i18n/client";
import { useNoResetSubmit } from "./useNoResetSubmit";

type Copy = { heading: string; body: string; submit: string; success: string };

export function BookingForm({ copy, services }: { copy: Copy; services: string[] }) {
  const tr = useT();
  const b = tr.bookUs;
  const [state, action, pending] = useActionState(requestBooking, idle);
  const onSubmit = useNoResetSubmit(action);
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const [where, setWhere] = useState(v.where || "yours");
  const [type, setType] = useState(v.type || "");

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

  const types = [...services, b.somethingElse].map((t) => ({ value: t, label: t }));

  return (
    <form id="request" action={action} onSubmit={onSubmit} noValidate className="relative flex scroll-mt-28 flex-col gap-5 border-t border-sky pt-7">
      <h2 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{copy.heading}</h2>
      {copy.body ? (
        <p className="text-[15px] leading-[1.6] text-white/80">
          <Rich text={copy.body} />
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <TextField label={tr.form.name} name="name" autoComplete="name" placeholder={tr.form.namePh} required defaultValue={v.name} error={e.name} />
        <TextField label={b.organisation} name="organisation" autoComplete="organization" placeholder={b.organisationPh} defaultValue={v.organisation} error={e.organisation} />
        <TextField label={tr.form.email} name="email" type="email" autoComplete="email" placeholder="you@email.com" required defaultValue={v.email} error={e.email} />
        <TextField label={tr.form.phone} name="phone" type="tel" autoComplete="tel" placeholder={tr.form.optional} defaultValue={v.phone} error={e.phone} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Select label={b.whatFor} name="type" placeholder={b.choose} options={types} value={type} onChange={setType} error={e.type} />
        <TextField label={b.when} name="date" placeholder={b.whenPh} defaultValue={v.date} error={e.date} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs tracking-[0.12em] text-sky">{b.where}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ["yours", b.atYours],
            ["studio", b.atStudio],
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
        <TextField label={b.location} name="location" placeholder={b.locationPh} required defaultValue={v.location} error={e.location} />
      ) : null}

      <TextField label={b.audience} name="audience" placeholder={b.audiencePh} defaultValue={v.audience} error={e.audience} />

      <TextArea
        label={b.tell}
        name="message"
        placeholder={b.tellPh}
        required
        defaultValue={v.message}
        error={e.message}
      />
      <Honeypot />
      <FormMessage status={state.status} message={state.message} />
      <button type="submit" disabled={pending} className="btn-primary mt-2 w-full disabled:opacity-60 md:w-auto md:self-start">
        {pending ? tr.form.sending : copy.submit}
      </button>
    </form>
  );
}
