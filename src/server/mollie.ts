import "server-only";
import createMollieClient from "@mollie/api-client";

type MollieClient = ReturnType<typeof createMollieClient>;
import { siteUrl } from "@/lib/site";
import { config, has } from "./config";

let client: MollieClient | null = null;

export function mollie() {
  if (!has.mollie) return null;
  client ??= createMollieClient({ apiKey: config.mollieKey });
  return client;
}

/** Mollie can't reach localhost, so webhooks are only sent to a public URL. */
export const webhookUrl = /localhost|127\.0\.0\.1/.test(siteUrl) ? undefined : `${siteUrl}/api/mollie/webhook`;

export const euros = (cents: number) => ({ currency: "EUR", value: (cents / 100).toFixed(2) });
