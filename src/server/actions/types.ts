export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Echo of submitted values so fields keep their input after an error. */
  values?: Record<string, string>;
};

export const idle: FormState = { status: "idle" };
