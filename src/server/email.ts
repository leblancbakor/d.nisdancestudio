import "server-only";
import { Resend } from "resend";
import { config, has } from "./config";

let client: Resend | null = null;

type Mail = { to: string; subject: string; text: string; replyTo?: string };

/** Plain-text email via Resend. Logs instead when Resend isn't configured. */
export async function sendMail({ to, subject, text, replyTo }: Mail) {
  if (!to) return;
  if (!has.email) {
    console.info(`[email:not-configured] to=${to} subject="${subject}"\n${text}`);
    return;
  }
  client ??= new Resend(config.resendKey);
  const { error } = await client.emails.send({ from: config.emailFrom, to, subject, text, replyTo });
  if (error) console.error("[email] send failed:", error);
}
