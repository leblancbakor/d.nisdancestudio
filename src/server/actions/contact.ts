"use server";

import { after } from "next/server";
import { z } from "zod";
import { getBookingSettings } from "@/lib/content";
import { demoMode, has } from "../config";
import { handoff } from "../handoff";
import { siteUrl } from "@/lib/site";
import { db } from "../db";
import { sendMail } from "../email";
import type { FormState } from "./types";

const schema = z.object({
  name: z.string().min(2, "Please fill in your name.").max(80),
  email: z.email("That email address doesn't look right."),
  subject: z.string().max(120).optional(),
  message: z.string().min(5, "Write a short message.").max(4000),
});

export async function sendMessage(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = Object.fromEntries(
    ["name", "email", "subject", "message"].map((k) => [k, String(fd.get(k) ?? "").trim()]),
  );
  if (String(fd.get("company") ?? "") !== "") return { status: "success" };

  const parsed = schema.safeParse({ ...values, subject: values.subject || undefined });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { status: "error", message: "Check the highlighted fields.", fieldErrors, values };
  }
  const input = parsed.data;
  const { notificationEmail } = await getBookingSettings();

  // Save it when there's a database. Without Resend the site can't email Dinan
  // itself, so the visitor sends it from their own email app as well.
  const sb = db();
  if (sb) {
    const { error } = await sb.from("contact_messages").insert({ ...input, subject: input.subject ?? null });
    if (error) console.error("[contact] insert failed:", error);
  }
  if (!has.email) {
    const done = await handoff({
      subject: `Website message${input.subject ? `: ${input.subject}` : ""} · ${input.name}`,
      body: `${input.message}\n\n${input.name}\n${input.email}\n\nSent from ${siteUrl}`,
      from: { name: input.name, email: input.email },
    });
    if (done) return { ...done, values };
    if (!sb && !demoMode) {
      return { status: "error", message: "The form isn't connected yet. Message us on WhatsApp or Instagram instead.", values };
    }
    return { status: "success" };
  }

  after(() =>
    sendMail({
      to: notificationEmail,
      replyTo: input.email,
      subject: `Website message${input.subject ? `: ${input.subject}` : ""} · ${input.name}`,
      text: `${input.name} <${input.email}>\n\n${input.message}`,
    }),
  );
  return { status: "success" };
}
