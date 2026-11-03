import "server-only";
import { PaymentStatus, SequenceType } from "@mollie/api-client";
import { getBookingSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { db } from "./db";
import { sendMail } from "./email";
import { euros, mollie, webhookUrl } from "./mollie";

export type Order = {
  id: string;
  name: string;
  email: string;
  plan_sku: string;
  plan_title: string;
  kind: "monthly" | "pass" | "single";
  amount_cents: number;
  classes: string[];
  status: "open" | "paid" | "active" | "failed" | "canceled" | "expired" | "ended";
  mollie_customer_id: string | null;
  mollie_payment_id: string | null;
  mollie_subscription_id: string | null;
  confirmed_at: string | null;
};

const addMonths = (d: Date, n: number) => {
  const x = new Date(d);
  x.setUTCMonth(x.getUTCMonth() + n);
  return x.toISOString().slice(0, 10);
};

/**
 * Bring an order in line with a Mollie payment. Idempotent: called by the
 * webhook and again when the customer lands on the return page.
 */
export async function applyPayment(paymentId: string): Promise<Order | null> {
  const m = mollie();
  const sb = db();
  if (!m || !sb) return null;

  const payment = await m.payments.get(paymentId);
  const meta = (payment.metadata ?? {}) as { orderId?: string };
  const amountCents = Math.round(Number(payment.amount.value) * 100);

  // Recurring payments from a subscription carry no orderId; find it by subscription.
  let orderQuery = sb.from("orders").select("*");
  orderQuery = meta.orderId
    ? orderQuery.eq("id", meta.orderId)
    : payment.subscriptionId
      ? orderQuery.eq("mollie_subscription_id", payment.subscriptionId)
      : orderQuery.eq("mollie_payment_id", payment.id);
  const { data: order } = await orderQuery.maybeSingle<Order>();

  await sb.from("payments").upsert({
    mollie_payment_id: payment.id,
    order_id: order?.id ?? null,
    status: payment.status,
    sequence_type: payment.sequenceType,
    amount_cents: amountCents,
    updated_at: new Date().toISOString(),
  });
  if (!order) return null;

  // Later monthly collections: only tell the studio when one fails.
  if (payment.sequenceType === SequenceType.recurring) {
    if (payment.status === PaymentStatus.failed) {
      const { notificationEmail } = await getBookingSettings();
      await sendMail({
        to: notificationEmail,
        subject: `Monthly payment failed: ${order.name}`,
        text: `The monthly collection for ${order.name} (${order.email}, ${order.plan_title}) failed.\nMollie payment: ${payment.id}`,
      });
    }
    return order;
  }

  let next: Partial<Order> = {};
  if (payment.status === PaymentStatus.paid) {
    next.status = order.kind === "monthly" ? "active" : "paid";
    if (order.kind === "monthly" && !order.mollie_subscription_id && order.mollie_customer_id) {
      const sub = await m.customerSubscriptions.create({
        customerId: order.mollie_customer_id,
        amount: euros(order.amount_cents),
        interval: "1 month",
        startDate: addMonths(new Date(), 1),
        description: `${order.plan_title} · ${order.id.slice(0, 8)}`,
        webhookUrl,
        metadata: { orderId: order.id },
      });
      next.mollie_subscription_id = sub.id;
    }
  } else if (
    payment.status === PaymentStatus.failed ||
    payment.status === PaymentStatus.expired ||
    payment.status === PaymentStatus.canceled
  ) {
    next.status = payment.status as Order["status"];
  }

  const confirmNow = !!next.status && ["paid", "active"].includes(next.status) && !order.confirmed_at;
  if (confirmNow) next.confirmed_at = new Date().toISOString();

  if (Object.keys(next).length) {
    // confirmed_at guard makes the confirmation email go out once, even if
    // the webhook and the return page race.
    let q = sb.from("orders").update({ ...next, updated_at: new Date().toISOString() }).eq("id", order.id);
    if (confirmNow) q = q.is("confirmed_at", null);
    const { data: updated } = await q.select("*").maybeSingle<Order>();
    if (confirmNow && updated) await sendConfirmation(updated);
    next = updated ?? { ...order, ...next };
  }
  return { ...order, ...next };
}

async function sendConfirmation(order: Order) {
  const { notificationEmail } = await getBookingSettings();
  const classes = order.classes.length ? `\nClasses: ${order.classes.join(", ")}` : "";
  const amount = euros(order.amount_cents).value;
  const monthly =
    order.kind === "monthly"
      ? `\n\nYour plan renews every month by direct debit (€${amount}). To cancel, message us before the next collection.`
      : "";

  await Promise.all([
    sendMail({
      to: order.email,
      replyTo: notificationEmail || undefined,
      subject: `You're in: ${order.plan_title}`,
      text: `Hi ${order.name},\n\nThanks! Your payment for ${order.plan_title} (€${amount}) went through.${classes}${monthly}\n\nSee you in class.\nD.NIS Dance Studio\n${siteUrl}`,
    }),
    sendMail({
      to: notificationEmail,
      replyTo: order.email,
      subject: `New sign-up: ${order.plan_title} · ${order.name}`,
      text: `${order.name} <${order.email}> paid €${amount} for ${order.plan_title}.${classes}\nOrder: ${order.id}`,
    }),
  ]);
}
