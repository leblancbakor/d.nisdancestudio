"use server";

import { z } from "zod";
import { getBookUsPage } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { demoMode } from "../config";
import { db } from "../db";
import { handoff } from "../handoff";
import type { FormState } from "./types";
import { isLang, type Lang } from "@/i18n/config";
import { t, type Dict } from "@/i18n/dict";

const FIELDS = ["name", "organisation", "email", "phone", "type", "date", "where", "location", "audience", "message"] as const;

const schema = (tr: Dict) =>
  z
    .object({
      name: z.string().min(2, tr.form.errName).max(80),
      organisation: z.string().max(120).optional(),
      email: z.email(tr.form.errEmail),
      phone: z.string().max(40).optional(),
      type: z.string().min(1, tr.bookUs.errType).max(80),
      date: z.string().max(80).optional(),
      where: z.enum(["studio", "yours"], { message: tr.bookUs.errWhere }),
      location: z.string().max(160).optional(),
      audience: z.string().max(80).optional(),
      message: z.string().min(10, tr.bookUs.errMessage).max(4000),
    })
    .refine((v) => v.where !== "yours" || (v.location ?? "").length >= 2, {
      path: ["location"],
      message: tr.bookUs.errLocation,
    });

export async function requestBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(fd.get(k) ?? "").trim()]));
  if (String(fd.get("company") ?? "") !== "") return { status: "success" }; // honeypot

  const lang: Lang = isLang(fd.get("lang")) ? (fd.get("lang") as Lang) : "en";
  const tr = t(lang);
  const required = new Set(["name", "email", "type", "message"]);
  const parsed = schema(tr).safeParse(
    Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v || (required.has(k) ? "" : undefined)])),
  );
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { status: "error", message: tr.form.checkFields, fieldErrors, values };
  }
  const v = parsed.data;
  const page = await getBookUsPage(lang);

  const subject = `Booking request: ${v.type} · ${v.organisation || v.name}`;
  const lines = [
    "Booking request",
    "",
    `What: ${v.type}`,
    `When: ${v.date || "flexible / not decided"}`,
    `Where: ${v.where === "studio" ? "at the D.NIS studio" : v.location}`,
    v.audience ? `Group / audience: ${v.audience}` : null,
    "",
    v.message,
    "",
    `${v.name}${v.organisation ? `, ${v.organisation}` : ""}`,
    v.email,
    v.phone || null,
    "",
    lang === "nl" ? "Language: Dutch" : null,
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
      subject: tr.bookUs.mailSubject,
      text: `${tr.bookUs.mailBody(v.name, `${v.type}${v.date ? `, ${v.date}` : ""}`)}\n${siteUrl}`,
    },
  });
  if (done) return { ...done, values };
  if (sb || demoMode) return { status: "success" };
  return { status: "error", message: tr.bookUs.notConnected, values };
}
