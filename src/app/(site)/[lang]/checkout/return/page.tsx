import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPricePlans } from "@/lib/content";
import { db } from "@/server/db";
import { applyPayment, type Order } from "@/server/orders";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).tr.checkout.payment, robots: { index: false } };
}

type Search = Promise<{ order?: string; demo?: string; plan?: string }>;

export default async function CheckoutReturn({ searchParams }: { searchParams: Search }) {
  const { tr } = await getI18n();
  return (
    <section className="pt-header">
      <div className="flex min-h-[70svh] flex-col gap-8 px-gutter pb-24 pt-10 md:max-w-[960px] md:px-gutter-lg md:pt-20">
        <Suspense fallback={<p className="t-label text-faint">{tr.checkout.checking}</p>}>
          <Status searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Status({ searchParams }: { searchParams: Search }) {
  const { order: orderId, demo, plan } = await searchParams;
  const { tr, href: toLang } = await getI18n();
  const c = tr.checkout;

  if (demo) {
    const p = (await getPricePlans()).find((x) => x.sku === plan);
    return (
      <Message
        title={c.demoTitle}
        body={c.demoBody(p?.title ?? c.yourPlan)}
      />
    );
  }

  const order = orderId && /^[0-9a-f-]{36}$/.test(orderId) ? await loadOrder(orderId) : null;
  if (!order) return <Message title={c.notFoundTitle} body={c.notFoundBody} />;

  switch (order.status) {
    case "paid":
    case "active":
      return (
        <Message
          title={c.paidTitle}
          body={c.paidBody(order.plan_title, order.email, order.kind === "monthly")}
          cta={{ label: c.back, href: toLang("/") }}
        />
      );
    case "open":
      return <Message title={c.pendingTitle} body={c.pendingBody} />;
    default:
      return (
        <Message
          title={c.failedTitle}
          body={c.failedBody}
          cta={{ label: c.tryAgain, href: toLang("/classes#signup") }}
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
