import "server-only";

/** Which integrations are configured. Missing keys = demo mode in development. */
export const config = {
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  mollieKey: process.env.MOLLIE_API_KEY ?? "",
  resendKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "",
  isDev: process.env.NODE_ENV !== "production",
};

export const has = {
  db: !!(config.supabaseUrl && config.supabaseServiceKey),
  mollie: !!config.mollieKey,
  email: !!(config.resendKey && config.emailFrom),
};

/** Online payments need both Mollie and the database. Until then sign-ups go to the studio by email. */
export const paymentsOnline = has.db && has.mollie;

/** Without a database, forms only "work" locally (nothing is saved). */
export const demoMode = !has.db && config.isDev;
