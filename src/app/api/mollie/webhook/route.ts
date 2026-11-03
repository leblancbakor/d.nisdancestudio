import { applyPayment } from "@/server/orders";

// Mollie posts `id=tr_…` on every status change. The body is untrusted: we
// only use the id to fetch the payment from Mollie ourselves.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  if (!/^tr_\w+$/.test(id)) return new Response("Bad request", { status: 400 });

  try {
    await applyPayment(id);
  } catch (err) {
    console.error("[mollie] webhook failed for", id, err);
    // 500 makes Mollie retry later.
    return new Response("Error", { status: 500 });
  }
  return new Response("OK");
}
