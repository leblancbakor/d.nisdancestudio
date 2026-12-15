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
import { db, insertCompat } from "../db";
import { sendMail } from "../email";
import { euros, mollie, webhookUrl } from "../mollie";
import type { FormState } from "./types";

const NOT_OPEN =
  "Online booking isn't open yet. Message us on WhatsApp or email and we'll book you in.";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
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

const phoneRule = z
  .string()
  .min(1, "Fill in your phone number.")
  .regex(/^[+0-9 ()-]{8,30}$/, "Use a valid number, e.g. +31 6 12345678.");

const wantsNewsletter = (fd: FormData) => fd.get("newsletter") === "on";

// ---------------------------------------------------------------- trial

const trialSchema = z.object({
  name: z.string().min(2, "Please fill in your name.").max(80),
  email: z.email("That email address doesn't look right."),
  phone: phoneRule,
  classSlug: z.string().min(1, "Pick a class."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date."),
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

  const parsed = trialSchema.safeParse(base);
  const { values: gValues, result: g } = readGuardian(fd);
  const values = { ...base, ...gValues };
  const newsletter = wantsNewsletter(fd);
  if (!parsed.success || !g.ok) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...(g.ok ? {} : g.errors) },
      values,
    };
  }
  const input = parsed.data;

  // Re-check the date live: the form's list can be up to 15 minutes old.
  const { classes } = await getTrialOptionsNow();
  const cls = classes.find((c) => c.slug === input.classSlug);
  const occ = cls?.dates.find((d) => d.date === input.date && !d.status);
  if (!cls || !occ) {
    return {
      status: "error",
      message: "That date is full or no longer available. Pick another one.",
      fieldErrors: { date: "Full or no longer available." },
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
          message: `You're already booked for ${cls.title} on ${occ.label}.`,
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
      ...g.lines,
      "",
      `Sent from ${siteUrl}`,
    ].filter((l) => l !== null);
    const done = await handoff({
      subject: `Free trial: ${input.name} · ${cls.title} · ${occ.label}`,
      body: lines.join("\n"),
      from: { name: input.name, email: input.email },
      confirmation: {
        subject: `Your free trial: ${cls.title}, ${occ.label}`,
        text: `Hi ${input.name},\n\nThanks for signing up for a free trial class:\n\n${cls.title}\n${occ.label}, ${occ.start} – ${occ.end}\n\nSee you there!\n${siteUrl}`,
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
        message: `You're already booked for ${cls.title} on ${occ.label}.`,
        values,
      };
    }
    if (error) {
      console.error("[trial] insert failed:", error);
      return {
        status: "error",
        message:
          "Something went wrong on our side. Try again, or message us on WhatsApp.",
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
      getSiteSettings(),
    ]);
    const a = settings.address;
    const where = [a.street, `${a.postcode} ${a.city}`.trim()]
      .filter(Boolean)
      .join(", ");
    await Promise.all([
      sendMail({
        to: input.email,
        replyTo: notificationEmail || undefined,
        subject: `Your free trial: ${cls.title}, ${occ.label}`,
        text: `Hi ${input.name},\n\nYou're booked for a free trial class:\n\n${cls.title}\n${occ.label}, ${occ.start} – ${occ.end}\n${where}\n\nCome 10 minutes early, wear comfy clothes and clean indoor shoes, bring water. Can't make it? Just reply to this email.\n\nSee you there!\n${settings.name}\n${siteUrl}`,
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
            subject: `Free trial for ${input.name}: ${cls.title}, ${occ.label}`,
            text: `Hi ${g.guardian.name},\n\nYou signed ${input.name} up for a free trial class:\n\n${cls.title}\n${occ.label}, ${occ.start} – ${occ.end}\n${where}\n\nQuestions? Just reply to this email.\n\n${settings.name}\n${siteUrl}`,
          })
        : null,
    ]);
  });

  return { status: "success", message: undefined };
}

// ---------------------------------------------------------------- regular sign-up

const checkoutSchema = z.object({
  name: z.string().min(2, "Please fill in your name.").max(80),
  email: z.email("That email address doesn't look right."),
  phone: phoneRule,
  plan: z.string().min(1, "Pick a plan."),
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

  const parsed = checkoutSchema.safeParse(base);
  const { values: gValues, result: g } = readGuardian(fd);
  const values = { ...base, ...gValues };
  if (!parsed.success || !g.ok) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: { ...(parsed.success ? {} : fieldErrors(parsed.error)), ...(g.ok ? {} : g.errors) },
      values,
    };
  }

  // Price and rules always come from the CMS, never from the form.
  const [plans, { classes }] = await Promise.all([
    getPricePlans(),
    getTrialOptionsNow(),
  ]);
  const plan = plans.find((p) => p.sku === parsed.data.plan);
  if (!plan)
    return {
      status: "error",
      message: "Pick a plan.",
      fieldErrors: { plan: "Pick a plan." },
      values,
    };

  const known = new Map(classes.map((c) => [c.slug, c.label]));
  const chosen = picked.filter((s) => known.has(s));
  const need = classCount(plan.kind, plan.classesPerWeek);
  if (need !== null && chosen.length !== need) {
    const msg = need === 1 ? "Pick one class." : `Pick ${need} classes.`;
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
        subject: `Your sign-up: ${plan.title}`,
        text: `Hi ${parsed.data.name},\n\nThanks for signing up for ${plan.title} (${price})${classLabels.length ? `\nClasses: ${classLabels.join(", ")}` : ""}.\n\nWe'll email you the payment details soon. See you in class!\n${siteUrl}`,
      },
    });
    if (done) return { ...done, values };
    if (sb) return { status: "success" }; // saved; no studio address to email
    if (!demoMode) return { status: "error", message: NOT_OPEN, values };
  }

  if (plan.kind === "monthly" && fd.get("consent") !== "on") {
    const msg = "Please confirm the monthly direct debit.";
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
    redirect(`/checkout/return?demo=1&plan=${encodeURIComponent(plan.sku)}`);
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
      message: "Something went wrong on our side. Try again in a minute.",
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
        plan.kind === "monthly" ? `${plan.title}, first month` : plan.title,
      redirectUrl: `${siteUrl}/checkout/return?order=${order.id}`,
      webhookUrl,
      method: PaymentMethod.ideal,
      locale: Locale.en_US,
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
      message: "We couldn't start the payment. Try again in a minute.",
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
