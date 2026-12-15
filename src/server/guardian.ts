import "server-only";
import { z } from "zod";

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

/** Columns added by 0005; insertCompat drops them if the migration hasn't run yet. */
export const GUARDIAN_COLUMNS = ["is_minor", "guardian_name", "guardian_email", "guardian_phone", "guardian_consent_at"];

type Ok = {
  ok: true;
  minor: boolean;
  columns: Record<string, unknown>;
  /** Lines for the studio's email (empty for adults). */
  lines: string[];
  /** Guardian to copy on confirmation emails. */
  guardian: { name: string; email: string } | null;
};
type Err = { ok: false; errors: Record<string, string> };

export function readGuardian(fd: FormData): { values: Record<string, string>; result: Ok | Err } {
  const get = (k: string) => String(fd.get(k) ?? "").trim();
  const values = {
    age: get("age"),
    guardianName: get("guardianName"),
    guardianEmail: get("guardianEmail"),
    guardianPhone: get("guardianPhone"),
    guardianConsent: get("guardianConsent"),
  };

  if (values.age !== "adult" && values.age !== "minor") {
    return { values, result: { ok: false, errors: { age: "Pick your age." } } };
  }
  if (values.age === "adult") {
    return { values, result: { ok: true, minor: false, columns: { is_minor: false }, lines: [], guardian: null } };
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
        is_minor: true,
        guardian_name: g.guardianName,
        guardian_email: g.guardianEmail.toLowerCase(),
        guardian_phone: g.guardianPhone,
        guardian_consent_at: new Date().toISOString(),
      },
      lines: [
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
