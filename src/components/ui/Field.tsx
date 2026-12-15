"use client";

import { useId } from "react";
import { useLang, useT } from "@/i18n/client";

// What people type shows exactly as typed (so they can check the capitals in
// their name and email); placeholders keep the site's all-caps style.
const control =
  "min-h-[52px] w-full border border-white/35 bg-ground/35 px-4 text-[15px] normal-case tracking-[0.02em] text-white placeholder:uppercase placeholder:tracking-[0.04em] placeholder:text-white/45 focus:border-sky focus:outline-none aria-[invalid=true]:border-[#ff9b8a]";

type Base = { label: string; name: string; error?: string; hint?: string; className?: string };

function Wrap({ id, label, error, hint, className = "", children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-xs tracking-[0.12em] text-sky">
        {label}
      </label>
      {children}
      {hint && !error ? <p id={`${id}-hint`} className="text-xs tracking-[0.06em] text-white/60">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs tracking-[0.06em] text-[#ffb4a8]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function TextField({
  type = "text",
  autoComplete,
  placeholder,
  required,
  defaultValue,
  value,
  onChange,
  min,
  max,
  ...rest
}: Base & {
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
  /** Controlled value (with onChange); otherwise defaultValue. */
  value?: string;
  onChange?: (v: string) => void;
  min?: string;
  max?: string;
}) {
  const id = useId();
  return (
    <Wrap id={id} {...rest}>
      <input
        id={id}
        name={rest.name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        {...(value !== undefined ? { value, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value) } : { defaultValue })}
        min={min}
        max={max}
        aria-invalid={rest.error ? true : undefined}
        aria-describedby={describedBy(id, rest.error, rest.hint)}
        className={`${control} ${type === "date" ? "[color-scheme:dark]" : ""}`}
      />
    </Wrap>
  );
}

export function TextArea({ placeholder, required, defaultValue, ...rest }: Base & { placeholder?: string; required?: boolean; defaultValue?: string }) {
  const id = useId();
  return (
    <Wrap id={id} {...rest}>
      <textarea
        id={id}
        name={rest.name}
        placeholder={placeholder}
        required={required}
        defaultValue={defaultValue}
        rows={6}
        aria-invalid={rest.error ? true : undefined}
        aria-describedby={describedBy(id, rest.error, rest.hint)}
        className={`${control} resize-y bg-transparent py-3.5`}
      />
    </Wrap>
  );
}

export function SelectField({
  options,
  value,
  defaultValue,
  onChange,
  required,
  ...rest
}: Base & {
  options: { value: string; label: string }[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  required?: boolean;
}) {
  const id = useId();
  return (
    <Wrap id={id} {...rest}>
      <select
        id={id}
        name={rest.name}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        required={required}
        aria-invalid={rest.error ? true : undefined}
        aria-describedby={describedBy(id, rest.error, rest.hint)}
        className={`${control} select-chevron appearance-none pr-10`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-ground">
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

/** Off-screen field bots fill in; real people never see it. */
export function Honeypot() {
  const tr = useT();
  const lang = useLang();
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        {tr.form.honeypot}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {/* Every form has a honeypot, so it also carries the page language for the server. */}
      <input type="hidden" name="lang" value={lang} />
    </div>
  );
}

export function FormMessage({ status, message }: { status?: "success" | "error" | "idle" | "email"; message?: string }) {
  if (!message || status === "idle" || status === "email") return null;
  return (
    <p
      role={status === "error" ? "alert" : "status"}
      className={`border px-4 py-3 text-sm leading-relaxed tracking-[0.04em] ${
        status === "error" ? "border-[#ffb4a8] text-[#ffd8d1]" : "border-sky bg-sky/10 text-white"
      }`}
    >
      {message}
    </p>
  );
}

/** Newsletter opt-in. Unticked by default: consent must be an active choice (AVG/GDPR). */
export function NewsletterOptIn({ defaultChecked }: { defaultChecked?: boolean }) {
  const tr = useT();
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-[1.5] tracking-[0.04em] text-white/85">
      <input type="checkbox" name="newsletter" defaultChecked={defaultChecked} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-sky" />
      <span>{tr.form.newsletter}</span>
    </label>
  );
}
