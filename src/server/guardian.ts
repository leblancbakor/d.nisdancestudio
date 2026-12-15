import "server-only";
import { z } from "zod";
import { ADULT_AGE, ageOn, isIsoDate } from "@/lib/age";
import { studioDate } from "@/lib/time";

/**
 * Under-18 sign-ups need a parent or legal guardian. Shared by the trial and
 * regular sign-up actions; field names match GuardianFields.tsx, columns match
 * supabase/migrations/0005_guardians.sql.
 */
const phone = z
  .string()
  .min(1, "Fill in their phone number.")
  .regex(/^[+0-9 ()-]{8,30}$/, "Use a valid number, e.g. +31 6 12345678.");

const guardianSchema = z.object({
  guardianName: z.string().min(2, "Fill in their name.").max(80),
  guardianEmail: z.email("That email address doesn't look right."),
  guardianPhone: phone,
  guardianConsent: z.literal("on", { error: "A parent or guardian has to give permission." }),
});

/** Columns added by 0005 and 0006; insertCompat drops any the database doesn't have yet. */
export const GUARDIAN_COLUMNS = ["dob", "is_minor", "guardian_name", "guardian_email", "guardian_phone", "guardian_consent_at"];

type Ok = {
  ok: true;
  minor: boolean;
  columns: Record<string, unknown>;
  /** Lines for the studio's email: date of birth, plus the guardian for under 18. */
  lines: string[];
  /** Guardian to copy on confirmation emails. */
  guardian: { name: string; email: string } | null;
};
type Err = { ok: false; errors: Record<string, string> };

const dobLabel = (dob: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${dob}T12:00:00Z`));

/**
 * Date of birth for every sign-up; under 18 (on the day of signing up, studio
 * time) also needs a parent or guardian with their permission.
 */
export function readGuardian(fd: FormData): { values: Record<string, string>; result: Ok | Err } {
  const get = (k: string) => String(fd.get(k) ?? "").trim();
  const values = {
    dob: get("dob"),
    guardianName: get("guardianName"),
    guardianEmail: get("guardianEmail"),
    guardianPhone: get("guardianPhone"),
    guardianConsent: get("guardianConsent"),
  };

  const today = studioDate(new Date());
  if (!values.dob) return { values, result: { ok: false, errors: { dob: "Fill in your date of birth." } } };
  if (!isIsoDate(values.dob) || values.dob > today || values.dob < "1920-01-01") {
    return { values, result: { ok: false, errors: { dob: "That date doesn't look right." } } };
  }
  const age = ageOn(values.dob, today);
  const dobLine = `Date of birth: ${dobLabel(values.dob)} (${age})`;

  if (age >= ADULT_AGE) {
    return { values, result: { ok: true, minor: false, columns: { dob: values.dob, is_minor: false }, lines: [dobLine], guardian: null } };
  }

  const parsed = guardianSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { values, result: { ok: false, errors } };
  }
  const g = parsed.data;
  return {
    values,
    result: {
      ok: true,
      minor: true,
      columns: {
        dob: values.dob,
        is_minor: true,
        guardian_name: g.guardianName,
        guardian_email: g.guardianEmail.toLowerCase(),
        guardian_phone: g.guardianPhone,
        guardian_consent_at: new Date().toISOString(),
      },
      lines: [
        dobLine,
        "",
        "UNDER 18, signed up by parent or guardian:",
        `Guardian: ${g.guardianName}`,
        `Guardian email: ${g.guardianEmail}`,
        `Guardian phone: ${g.guardianPhone}`,
        "Guardian gave permission: yes",
      ],
      guardian: { name: g.guardianName, email: g.guardianEmail },
    },
  };
}
