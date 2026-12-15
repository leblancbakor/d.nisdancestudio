"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { ADULT_AGE, ageOn, isIsoDate } from "@/lib/age";

type Props = { values?: Record<string, string>; errors: Record<string, string> };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Date of birth for trial bookings and sign-ups. Under 18 needs a parent or
 * legal guardian to sign up, so a date of birth under 18 opens their contact
 * fields and a consent box. The server checks the age again (src/server/guardian.ts).
 */
export function GuardianFields({ values, errors }: Props) {
  const [dob, setDob] = useState(values?.dob ?? "");
  // Today is only read once a date is filled in (never while the page is pre-rendered).
  const max = dob ? today() : undefined;
  const minor = !!max && isIsoDate(dob) && dob <= max && ageOn(dob, max) < ADULT_AGE;

  return (
    <>
      <TextField
        label="Date of birth"
        name="dob"
        type="date"
        autoComplete="bday"
        required
        min="1920-01-01"
        max={max}
        value={dob}
        onChange={setDob}
        error={errors.dob}
        hint={minor ? undefined : "Under 18? A parent or guardian signs you up."}
      />

      {minor ? (
        <div className="flex flex-col gap-5 border-l-2 border-sky pl-4 md:pl-5">
          <p className="text-sm leading-[1.6] text-white/85">
            You&apos;re under 18, so a parent or legal guardian signs you up. Fill in their details below; we&apos;ll contact them about anything to do with classes and payment.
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
