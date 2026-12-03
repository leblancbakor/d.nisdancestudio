export type FormState = {
  /**
   * "email": the site can't take this online yet (no payments/database/mail
   * configured), so the visitor sends it to the studio from their own email app.
   */
  status: "idle" | "success" | "error" | "email";
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Echo of submitted values so fields keep their input after an error. */
  values?: Record<string, string>;
  /** Pre-written email for status "email". */
  email?: { to: string; subject: string; body: string };
};

export const idle: FormState = { status: "idle" };
