import "server-only";
import { getBookingSettings, getSiteSettings } from "@/lib/content";
import { has } from "./config";
import { sendMail } from "./email";
import type { FormState } from "./actions/types";

/** Where sign-ups go while online booking/payments are paused. */
export async function studioInbox() {
  const [{ notificationEmail }, s] = await Promise.all([getBookingSettings(), getSiteSettings("en")]);
  return notificationEmail || s.social.email || "";
}

/**
 * Hand a sign-up to the studio by email instead of handling it online.
 * With Resend set up the site sends it itself (plus a copy to the visitor);
 * without it, the visitor gets a pre-written email to send from their own app.
 * Returns null when there's no studio address to send to.
 */
export async function handoff({
  subject,
  body,
  from,
  confirmation,
  to: override,
}: {
  /** Send here instead of the studio inbox (e.g. a separate booking address). */
  to?: string;
  subject: string;
  body: string;
  from: { name: string; email: string };
  confirmation?: { subject: string; text: string };
}): Promise<FormState | null> {
  const to = override || (await studioInbox());
  if (!to) return null;

  if (has.email) {
    await Promise.all([
      sendMail({ to, replyTo: from.email, subject, text: body }),
      confirmation ? sendMail({ to: from.email, replyTo: to, subject: confirmation.subject, text: confirmation.text }) : null,
    ]);
    return { status: "success" };
  }
  return { status: "email", email: { to, subject, body } };
}
