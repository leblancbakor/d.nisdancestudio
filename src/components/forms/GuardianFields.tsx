"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";

type Props = { values?: Record<string, string>; errors: Record<string, string> };

/**
 * Age question for trial bookings and sign-ups. Under 18 needs a parent or
 * legal guardian to sign up, so that choice opens their contact fields and a
 * consent box. Field names match src/server/guardian.ts.
 */
export function GuardianFields({ values, errors }: Props) {
  const [age, setAge] = useState(values?.age ?? "");
  const minor = age === "minor";

  return (
    <>
      <fieldset className="flex flex-col gap-2" aria-describedby={errors.age ? "age-error" : undefined}>
        <legend className="mb-2 text-xs tracking-[0.12em] text-sky">Age</legend>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: "adult", label: "18 or older" },
            { value: "minor", label: "Under 18" },
          ].map((o) => (
            <label
              key={o.value}
              className={`flex min-h-[52px] cursor-pointer items-center justify-center border px-4 text-[15px] tracking-[0.04em] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky ${
                age === o.value ? "border-sky bg-sky/15 text-white" : errors.age ? "border-[#ff9b8a] text-white/85" : "border-white/35 text-white/85 hover:border-white/70"
              }`}
            >
              <input type="radio" name="age" value={o.value} checked={age === o.value} onChange={() => setAge(o.value)} className="sr-only" required />
              {o.label}
            </label>
          ))}
        </div>
        {errors.age ? (
          <p id="age-error" className="text-xs tracking-[0.06em] text-[#ffb4a8]">
            {errors.age}
          </p>
        ) : null}
      </fieldset>

      {minor ? (
        <div className="flex flex-col gap-5 border-l-2 border-sky pl-4 md:pl-5">
          <p className="text-sm leading-[1.6] text-white/85">
            Under 18? A parent or legal guardian signs you up. Fill in their details below; we&apos;ll contact them about anything to do with classes and payment.
          </p>
          <TextField label="Parent or guardian name" name="guardianName" autoComplete="off" placeholder="Their full name" required defaultValue={values?.guardianName} error={errors.guardianName} />
          <TextField label="Parent or guardian email" name="guardianEmail" type="email" autoComplete="off" placeholder="parent@email.com" required defaultValue={values?.guardianEmail} error={errors.guardianEmail} />
          <TextField label="Parent or guardian phone" name="guardianPhone" type="tel" autoComplete="off" placeholder="+31 6 12345678" required defaultValue={values?.guardianPhone} error={errors.guardianPhone} />
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-[1.5] tracking-[0.04em] text-white/85">
            <input
              type="checkbox"
              name="guardianConsent"
              defaultChecked={values?.guardianConsent === "on"}
              aria-invalid={errors.guardianConsent ? true : undefined}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-sky"
            />
            <span>
              I am the parent or legal guardian and I give permission for this sign-up.
              {errors.guardianConsent ? <span className="mt-1 block text-xs text-[#ffb4a8]">{errors.guardianConsent}</span> : null}
            </span>
          </label>
        </div>
      ) : null}
    </>
  );
}
