"use server";

import { z } from "zod";
import { getBookUsPage } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { demoMode } from "../config";
import { db } from "../db";
import { handoff } from "../handoff";
import type { FormState } from "./types";

const FIELDS = ["name", "organisation", "email", "phone", "type", "date", "where", "location", "audience", "budget", "message"] as const;

const schema = z
  .object({
    name: z.string().min(2, "Please fill in your name.").max(80),
    organisation: z.string().max(120).optional(),
    email: z.email("That email address doesn't look right."),
    phone: z.string().max(40).optional(),
    type: z.string().min(1, "Pick what you'd like to book us for.").max(80),
    date: z.string().max(80).optional(),
    where: z.enum(["studio", "yours"], { message: "Pick where it takes place." }),
    location: z.string().max(160).optional(),
    audience: z.string().max(80).optional(),
    budget: z.string().max(40).optional(),
    message: z.string().min(10, "Tell us a bit about the event.").max(4000),
  })
  .refine((v) => v.where !== "yours" || (v.location ?? "").length >= 2, {
    path: ["location"],
    message: "Where is it? A venue or city is enough.",
  });

export async function requestBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(fd.get(k) ?? "").trim()]));
  if (String(fd.get("company") ?? "") !== "") return { status: "success" }; // honeypot

  const required = new Set(["name", "email", "type", "message"]);
  const parsed = schema.safeParse(
    Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v || (required.has(k) ? "" : undefined)])),
  );
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { status: "error", message: "Check the highlighted fields.", fieldErrors, values };
  }
  const v = parsed.data;
  const page = await getBookUsPage();

  const subject = `Booking request: ${v.type} · ${v.organisation || v.name}`;
  const lines = [
    "Booking request",
    "",
    `What: ${v.type}`,
    `When: ${v.date || "flexible / not decided"}`,
    `Where: ${v.where === "studio" ? "at the D.NIS studio" : v.location}`,
    v.audience ? `Group / audience: ${v.audience}` : null,
    v.budget ? `Budget: ${v.budget}` : null,
    "",
    v.message,
    "",
    `${v.name}${v.organisation ? `, ${v.organisation}` : ""}`,
    v.email,
    v.phone || null,
    "",
    `Sent from ${siteUrl}/book-us`,
  ].filter((l) => l !== null);
  const body = lines.join("\n");

  // On record in the database (shows under Messages in /admin).
  const sb = db();
  if (sb) {
    const { error } = await sb.from("contact_messages").insert({ name: v.name, email: v.email, subject, message: body });
    if (error) console.error("[book-us] insert failed:", error);
  }

  const done = await handoff({
    to: page.bookingEmail || undefined,
    subject,
    body,
    from: { name: v.name, email: v.email },
    confirmation: {
      subject: "We got your booking request",
      text: `Hi ${v.name},\n\nThanks for your request (${v.type}${v.date ? `, ${v.date}` : ""}). We'll get back to you within two working days with ideas and a quote.\n\nD.NIS Dance Studio\n${siteUrl}`,
    },
  });
  if (done) return { ...done, values };
  if (sb || demoMode) return { status: "success" };
  return { status: "error", message: "The form isn't connected yet. Email or WhatsApp us instead (details on this page).", values };
}
