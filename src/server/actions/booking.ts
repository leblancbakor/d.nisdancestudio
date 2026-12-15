"use server";

import { Locale, PaymentMethod, SequenceType } from "@mollie/api-client";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import {
  getBookingSettings,
  getPricePlans,
  getSiteSettings,
} from "@/lib/content";
import { getTrialOptionsNow, TRIAL_COUNTS_TAG } from "@/lib/booking";
import { siteUrl } from "@/lib/site";
import { demoMode, has, paymentsOnline } from "../config";
import { handoff } from "../handoff";
import { GUARDIAN_COLUMNS, readGuardian } from "../guardian";
import { isLang, localizePath, type Lang } from "@/i18n/config";
import { t, type Dict } from "@/i18n/dict";
import { db, insertCompat } from "../db";
import { sendMail } from "../email";
import { euros, mollie, webhookUrl } from "../mollie";
import type { FormState } from "./types";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
/** The page's language, sent by every form (see Honeypot). */
const langOf = (fd: FormData): Lang => (isLang(fd.get("lang")) ? (fd.get("lang") as Lang) : "en");
const isBot = (fd: FormData) => text(fd, "company") !== "";

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

// ---------------------------------------------------------------- shared

const phoneRule = (tr: Dict) =>
  z
    .string()
    .min(1, tr.form.errPhone)
    .regex(/^[+0-9 ()-]{8,30}$/, tr.form.errPhoneFormat);

const wantsNewsletter = (fd: FormData) => fd.get("newsletter") === "on";

// ---------------------------------------------------------------- trial

const trialSchema = (tr: Dict) =>
  z.object({
    name: z.string().min(2, tr.form.errName).max(80),
    email: z.email(tr.form.errEmail),
    phone: phoneRule(tr),
    classSlug: z.string().min(1, tr.trial.errClass),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, tr.trial.errDate),
  });

export async function bookTrial(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const base = {
    name: text(fd, "name"),
    email: text(fd, "email"),
    phone: text(fd, "phone"),
    classSlug: text(fd, "classSlug"),
    date: text(fd, "date"),
  };
  if (isBot(fd)) return { status: "success", message: "Thanks!" };

  const lang = langOf(fd);
  const tr = t(lang);
  const NOT_OPEN = tr.form.notOpen;
  const parsed = trialSchema(tr).safeParse(base);
  const { values: gValues, result: g } = readGuardian(fd, tr);
  const values = { ...base, ...gValues };
  const newsletter = wantsNewsletter(fd);
  if (!parsed.success || !g.ok) {
    return {
      status: "error",
      message: tr.form.checkFields,
      fieldErrors: { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...(g.ok ? {} : g.errors) },
      values,
    };
  }
  const input = parsed.data;

  // Re-check the date live: the form's list can be up to 15 minutes old.
  const { classes } = await getTrialOptionsNow(lang);
  const cls = classes.find((c) => c.slug === input.classSlug);
  const occ = cls?.dates.find((d) => d.date === input.date && !d.status);
  if (!cls || !occ) {
    return {
      status: "error",
      message: tr.trial.full,
      fieldErrors: { date: tr.trial.fullShort },
      values,
    };
  }

  const sb = db();
  // Without Resend the site can't notify Dinan itself, so the visitor sends the
  // email (also when the booking is saved in the database, so nothing goes unseen).
  if (!sb || !has.email) {
    if (sb) {
      const { error } = await insertCompat(
        {
          name: input.name,
          email: input.email.toLowerCase(),
          phone: input.phone ?? null,
          class_slug: cls.slug,
          class_title: cls.title,
          class_date: occ.date,
          start_time: occ.start,
          newsletter,
          ...g.columns,
        },
        ["newsletter", ...GUARDIAN_COLUMNS],
        (row) => sb.from("trial_bookings").insert(row),
      );
      if (error?.code === "23505") {
        return {
          status: "error",
          message: tr.trial.already(cls.title, occ.label),
          values,
        };
      }
      if (error) console.error("[trial] insert failed:", error);
      if (!error) revalidateTag(TRIAL_COUNTS_TAG, { expire: 0 });
    }
    const lines = [
      "Free trial class sign-up",
      "",
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone}`,
      `Newsletter: ${newsletter ? "yes" : "no"}`,
      `Class: ${cls.title}`,
      `Date: ${occ.label}, ${occ.start} – ${occ.end}`,
      ...(lang === "nl" ? ["Language: Dutch"] : []),
      ...g.lines,
      "",
      `Sent from ${siteUrl}`,
    ].filter((l) => l !== null);
    const done = await handoff({
      subject: `Free trial: ${input.name} · ${cls.title} · ${occ.label}`,
      body: lines.join("\n"),
      from: { name: input.name, email: input.email },
      confirmation: {
        subject: tr.trial.mailSubject(cls.title, occ.label),
        text: tr.trial.handoffBody(input.name, cls.title, `${occ.label}, ${occ.start} – ${occ.end}`, siteUrl),
      },
    });
    if (done) return { ...done, values };
    if (sb) return { status: "success" }; // saved; no studio address to email
    if (!demoMode) return { status: "error", message: NOT_OPEN, values };
  }

  if (sb) {
    const { error } = await insertCompat(
      {
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone ?? null,
        class_slug: cls.slug,
        class_title: cls.title,
        class_date: occ.date,
        start_time: occ.start,
        newsletter,
        ...g.columns,
      },
      ["newsletter", ...GUARDIAN_COLUMNS],
      (row) => sb.from("trial_bookings").insert(row),
    );
    if (error?.code === "23505") {
      return {
        status: "error",
        message: tr.trial.already(cls.title, occ.label),
        values,
      };
    }
    if (error) {
      console.error("[trial] insert failed:", error);
      return {
        status: "error",
        message: tr.form.serverError,
        values,
      };
    }
    revalidateTag(TRIAL_COUNTS_TAG, { expire: 0 });
  } else {
    console.info("[trial:demo] not saved", input);
  }

  // Emails go out after the response, so the visitor isn't kept waiting.
  after(async () => {
    const [{ notificationEmail }, settings] = await Promise.all([
      getBookingSettings(),
      getSiteSettings(lang),
    ]);
    const a = settings.address;
    const where = [a.street, `${a.postcode} ${a.city}`.trim()]
      .filter(Boolean)
      .join(", ");
    await Promise.all([
      sendMail({
        to: input.email,
        replyTo: notificationEmail || undefined,
        subject: tr.trial.mailSubject(cls.title, occ.label),
        text: tr.trial.mailBody(input.name, cls.title, `${occ.label}, ${occ.start} – ${occ.end}`, where, settings.name, siteUrl),
      }),
      sendMail({
        to: notificationEmail,
        replyTo: input.email,
        subject: `Trial booked: ${input.name} · ${cls.title} · ${occ.label}`,
        text: `${input.name}\n${input.email}${input.phone ? `\n${input.phone}` : ""}\n\n${cls.title}, ${occ.label} ${occ.start}${g.lines.length ? `\n\n${g.lines.join("\n")}` : ""}`,
      }),
      g.guardian
        ? sendMail({
            to: g.guardian.email,
            replyTo: notificationEmail || undefined,
            subject: tr.trial.guardianSubject(input.name, cls.title, occ.label),
            text: tr.trial.guardianBody(g.guardian.name, input.name, cls.title, `${occ.label}, ${occ.start} – ${occ.end}`, where, settings.name, siteUrl),
          })
        : null,
    ]);
  });

  return { status: "success", message: undefined };
}

// ---------------------------------------------------------------- regular sign-up

const checkoutSchema = (tr: Dict) =>
  z.object({
    name: z.string().min(2, tr.form.errName).max(80),
    email: z.email(tr.form.errEmail),
    phone: phoneRule(tr),
    plan: z.string().min(1, tr.regular.errPlan),
  });

export async function startCheckout(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const base = {
    name: text(fd, "name"),
    email: text(fd, "email"),
    phone: text(fd, "phone"),
    plan: text(fd, "plan"),
  };
  const newsletter = wantsNewsletter(fd);
  const picked = fd.getAll("classes").map(String).filter(Boolean);
  if (isBot(fd)) return { status: "success" };

  const lang = langOf(fd);
  const tr = t(lang);
  const NOT_OPEN = tr.form.notOpen;
  const parsed = checkoutSchema(tr).safeParse(base);
  const { values: gValues, result: g } = readGuardian(fd, tr);
  const values = { ...base, ...gValues };
  if (!parsed.success || !g.ok) {
    return {
      status: "error",
      message: tr.form.checkFields,
      fieldErrors: { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...(g.ok ? {} : g.errors) },
      values,
    };
  }

  // Price and rules always come from the CMS, never from the form.
  const [plans, { classes }] = await Promise.all([
    getPricePlans(lang),
    getTrialOptionsNow(lang),
  ]);
  const plan = plans.find((p) => p.sku === parsed.data.plan);
  if (!plan)
    return {
      status: "error",
      message: tr.regular.errPlan,
      fieldErrors: { plan: tr.regular.errPlan },
      values,
    };

  const known = new Map(classes.map((c) => [c.slug, c.label]));
  const chosen = picked.filter((s) => known.has(s));
  const need = classCount(plan.kind, plan.classesPerWeek);
  if (need !== null && chosen.length !== need) {
    const msg = tr.regular.pickErr(need);
    return {
      status: "error",
      message: msg,
      fieldErrors: { classes: msg },
      values,
    };
  }
  if (!paymentsOnline) {
    // Payments paused: the sign-up goes to Dinan by email, who arranges payment.
    const price = `€${plan.price.toFixed(2).replace(".", ",")}${plan.unitShort ? ` ${plan.unitShort}` : ""}`;
    const classLabels = need === null ? [] : chosen.map((s) => known.get(s)!);
    // Keep a record in the database too (status "open", no Mollie IDs = signed
    // up by email, not paid yet), so a sign-up is never only in someone's inbox.
    const sb = db();
    if (sb) {
      const { error } = await insertCompat(
        {
          name: parsed.data.name,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone,
          newsletter,
          plan_sku: plan.sku,
          plan_title: plan.title,
          kind: plan.kind,
          amount_cents: Math.round(plan.price * 100),
          classes: classLabels,
          ...g.columns,
        },
        ["phone", "newsletter", ...GUARDIAN_COLUMNS],
        (row) => sb.from("orders").insert(row),
      );
      if (error) console.error("[signup] order insert failed:", error);
    }
    const lines = [
      "New sign-up",
      "",
      `Name: ${parsed.data.name}`,
      `Email: ${parsed.data.email}`,
      `Phone: ${parsed.data.phone}`,
      `Plan: ${plan.title} (${price})`,
      classLabels.length ? `Classes: ${classLabels.join(", ")}` : null,
      `Newsletter: ${newsletter ? "yes" : "no"}`,
      ...(lang === "nl" ? ["Language: Dutch"] : []),
      ...g.lines,
      "",
      "Payment: not paid yet. Please send me the payment details.",
      "",
      `Sent from ${siteUrl}`,
    ].filter((l) => l !== null);
    const done = await handoff({
      subject: `Sign-up: ${parsed.data.name} · ${plan.title}`,
      body: lines.join("\n"),
      from: { name: parsed.data.name, email: parsed.data.email },
      confirmation: {
        subject: tr.regular.mailSubject(plan.title),
        text: tr.regular.handoffBody(parsed.data.name, plan.title, price, classLabels.join(", "), siteUrl),
      },
    });
    if (done) return { ...done, values };
    if (sb) return { status: "success" }; // saved; no studio address to email
    if (!demoMode) return { status: "error", message: NOT_OPEN, values };
  }

  if (plan.kind === "monthly" && fd.get("consent") !== "on") {
    const msg = tr.regular.errConsent;
    return {
      status: "error",
      message: msg,
      fieldErrors: { consent: msg },
      values,
    };
  }

  const sb = db();
  const m = mollie();
  if (!sb || !m) {
    if (!demoMode) return { status: "error", message: NOT_OPEN, values };
    console.info("[checkout:demo] no payment created", {
      ...parsed.data,
      classes: chosen,
    });
    redirect(localizePath(`/checkout/return?demo=1&plan=${encodeURIComponent(plan.sku)}`, lang));
  }

  const amountCents = Math.round(plan.price * 100);
  const classLabels = need === null ? [] : chosen.map((s) => known.get(s)!);

  const { data: order, error } = await insertCompat(
    {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      newsletter,
      plan_sku: plan.sku,
      plan_title: plan.title,
      kind: plan.kind,
      amount_cents: amountCents,
      classes: classLabels,
      ...g.columns,
    },
    ["phone", "newsletter", ...GUARDIAN_COLUMNS],
    (row) =>
      sb.from("orders").insert(row).select("id").single<{ id: string }>(),
  );
  if (error || !order) {
    console.error("[checkout] order insert failed:", error);
    return {
      status: "error",
      message: tr.regular.orderError,
      values,
    };
  }

  let checkoutUrl: string | null = null;
  try {
    const customerId =
      plan.kind === "monthly"
        ? (
            await m.customers.create({
              name: parsed.data.name,
              email: parsed.data.email,
            })
          ).id
        : undefined;

    const payment = await m.payments.create({
      amount: euros(amountCents),
      description:
        plan.kind === "monthly" ? tr.regular.firstMonth(plan.title) : plan.title,
      redirectUrl: `${siteUrl}${localizePath(`/checkout/return?order=${order.id}`, lang)}`,
      webhookUrl,
      method: PaymentMethod.ideal,
      locale: lang === "nl" ? Locale.nl_NL : Locale.en_US,
      ...(customerId ? { customerId, sequenceType: SequenceType.first } : {}),
      metadata: { orderId: order.id },
    });

    await sb
      .from("orders")
      .update({
        mollie_payment_id: payment.id,
        mollie_customer_id: customerId ?? null,
      })
      .eq("id", order.id);
    checkoutUrl = payment.getCheckoutUrl();
  } catch (err) {
    console.error("[checkout] Mollie failed:", err);
  }

  if (!checkoutUrl) {
    return {
      status: "error",
      message: tr.regular.paymentError,
      values,
    };
  }
  redirect(checkoutUrl);
}

/** How many classes a plan needs picked (null = no choice needed). */
function classCount(kind: string, perWeek?: number | null): number | null {
  if (kind === "monthly") return perWeek ?? null;
  if (kind === "single") return 1;
  return null;
}
