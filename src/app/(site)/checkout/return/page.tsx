import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPricePlans } from "@/lib/content";
import { db } from "@/server/db";
import { applyPayment, type Order } from "@/server/orders";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

type Search = Promise<{ order?: string; demo?: string; plan?: string }>;

export default function CheckoutReturn({ searchParams }: { searchParams: Search }) {
  return (
    <section className="pt-header">
      <div className="flex min-h-[70svh] flex-col gap-8 px-gutter pb-24 pt-10 md:max-w-[960px] md:px-gutter-lg md:pt-20">
        <Suspense fallback={<p className="t-label text-faint">Checking your payment…</p>}>
          <Status searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Status({ searchParams }: { searchParams: Search }) {
  const { order: orderId, demo, plan } = await searchParams;

  if (demo) {
    const p = (await getPricePlans()).find((x) => x.sku === plan);
    return (
      <Message
        title="Demo mode"
        body={`Payments aren't connected yet, so nothing was charged or saved. With Mollie set up, this is where you'd pay for ${p?.title ?? "your plan"} by iDEAL.`}
      />
    );
  }

  const order = orderId && /^[0-9a-f-]{36}$/.test(orderId) ? await loadOrder(orderId) : null;
  if (!order) return <Message title="Order not found" body="We couldn't find that payment. If you were charged, message us and we'll sort it out." />;

  switch (order.status) {
    case "paid":
    case "active":
      return (
        <Message
          title="You're in."
          body={`Payment received for ${order.plan_title}. A confirmation is on its way to ${order.email}.${order.kind === "monthly" ? " Your plan renews monthly by direct debit; cancel any month." : ""}`}
          cta={{ label: "Back to the site", href: "/" }}
        />
      );
    case "open":
      return <Message title="Almost there" body="Your payment is still being processed. Refresh this page in a minute, or check your email for the confirmation." />;
    default:
      return (
        <Message
          title="Payment not completed"
          body="Nothing was charged. You can try again, or message us if something went wrong."
          cta={{ label: "Try again", href: "/classes#signup" }}
        />
      );
  }
}

async function loadOrder(id: string): Promise<Order | null> {
  const sb = db();
  if (!sb) return null;
  const { data } = await sb.from("orders").select("*").eq("id", id).maybeSingle<Order>();
  if (!data) return null;
  // Webhooks can lag (and never reach localhost): sync with Mollie on landing.
  if (data.status === "open" && data.mollie_payment_id) {
    try {
      return (await applyPayment(data.mollie_payment_id)) ?? data;
    } catch (err) {
      console.error("[checkout] sync failed:", err);
    }
  }
  return data;
}

function Message({ title, body, cta }: { title: string; body: string; cta?: { label: string; href: string } }) {
  return (
    <>
      <h1 className="t-display text-[46px] leading-[0.95] tracking-[-0.04em] md:text-[96px]">{title}</h1>
      <p className="max-w-[640px] text-[15px] leading-[1.6] text-muted md:text-base">{body}</p>
      {cta ? (
        <Link href={cta.href} className="btn-primary self-start">
          {cta.label}
        </Link>
      ) : null}
    </>
  );
}
