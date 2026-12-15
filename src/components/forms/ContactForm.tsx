"use client";

import { useActionState } from "react";
import { FormMessage, Honeypot, TextArea, TextField } from "@/components/ui/Field";
import { sendMessage } from "@/server/actions/contact";
import { idle } from "@/server/actions/types";
import { useNoResetSubmit } from "./useNoResetSubmit";
import { EmailHandoff } from "./EmailHandoff";
import { useT } from "@/i18n/client";

type Copy = { heading: string; subjectPlaceholder: string; submitLabel: string; successText: string };

export function ContactForm({ copy }: { copy: Copy }) {
  const tr = useT();
  const [state, action, pending] = useActionState(sendMessage, idle);
  const onSubmit = useNoResetSubmit(action);
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};

  if (state.status === "email" && state.email) {
    return <EmailHandoff heading={copy.heading} email={state.email} />;
  }

  if (state.status === "success") {
    return (
      <div className="flex flex-col gap-4 border-t border-sky pt-7" role="status">
        <h2 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{copy.heading}</h2>
        <p className="text-[15px] leading-[1.6] text-white/85">{copy.successText}</p>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="relative flex flex-col gap-5 border-t border-sky pt-7">
      <h2 className="t-display text-[22px] tracking-[-0.01em] md:text-[28px]">{copy.heading}</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <TextField label={tr.form.name} name="name" autoComplete="name" placeholder={tr.form.namePh} required defaultValue={v.name} error={e.name} />
        <TextField label={tr.form.email} name="email" type="email" autoComplete="email" placeholder="you@email.com" required defaultValue={v.email} error={e.email} />
      </div>
      <TextField label={tr.contact.subject} name="subject" placeholder={copy.subjectPlaceholder} defaultValue={v.subject} error={e.subject} />
      <TextArea label={tr.contact.message} name="message" placeholder={tr.contact.messagePh} required defaultValue={v.message} error={e.message} />
      <Honeypot />
      <FormMessage status={state.status} message={state.message} />
      <button type="submit" disabled={pending} className="btn-primary mt-2 w-full disabled:opacity-60 md:w-auto md:self-start">
        {pending ? tr.form.sending : copy.submitLabel}
      </button>
    </form>
  );
}
