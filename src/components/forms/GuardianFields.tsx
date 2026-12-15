"use client";

import { useState } from "react";
import { TextField } from "@/components/ui/Field";
import { useT } from "@/i18n/client";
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
  const a = useT().age;
  const [dob, setDob] = useState(values?.dob ?? "");
  // Today is only read once a date is filled in (never while the page is pre-rendered).
  const max = dob ? today() : undefined;
  const minor = !!max && isIsoDate(dob) && dob <= max && ageOn(dob, max) < ADULT_AGE;

  return (
    <>
      <TextField
        label={a.dob}
        name="dob"
        type="date"
        autoComplete="bday"
        required
        min="1920-01-01"
        max={max}
        value={dob}
        onChange={setDob}
        error={errors.dob}
        hint={minor ? undefined : a.dobHint}
      />

      {minor ? (
        <div className="anim-rise flex flex-col gap-5 border-l-2 border-sky pl-4 md:pl-5">
          <p className="text-sm leading-[1.6] text-white/85">
            {a.intro}
          </p>
          <TextField label={a.gName} name="guardianName" autoComplete="off" placeholder={a.gNamePh} required defaultValue={values?.guardianName} error={errors.guardianName} />
          <TextField label={a.gEmail} name="guardianEmail" type="email" autoComplete="off" placeholder="parent@email.com" required defaultValue={values?.guardianEmail} error={errors.guardianEmail} />
          <TextField label={a.gPhone} name="guardianPhone" type="tel" autoComplete="off" placeholder="+31 6 12345678" required defaultValue={values?.guardianPhone} error={errors.guardianPhone} />
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-[1.5] tracking-[0.04em] text-white/85">
            <input
              type="checkbox"
              name="guardianConsent"
              defaultChecked={values?.guardianConsent === "on"}
              aria-invalid={errors.guardianConsent ? true : undefined}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-sky"
            />
            <span>
              {a.consent}
              {errors.guardianConsent ? <span className="mt-1 block text-xs text-[#ffb4a8]">{errors.guardianConsent}</span> : null}
            </span>
          </label>
        </div>
      ) : null}
    </>
  );
}
