"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, checkPassword, isAdmin, sessionToken } from "@/server/admin-auth";
import { db } from "@/server/db";

export type LoginState = { error?: string };

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
  if (!checkPassword(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "Wrong password." };
  }
  const { value, maxAge } = sessionToken();
  (await cookies()).set(ADMIN_COOKIE, value, { httpOnly: true, secure: true, sameSite: "lax", path: "/admin", maxAge });
  revalidatePath("/admin");
  return {};
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  revalidatePath("/admin");
}

const TRIAL = ["booked", "attended", "no_show", "cancelled"] as const;
const ORDER = ["open", "paid", "active", "canceled", "ended"] as const;
const UUID = /^[0-9a-f-]{36}$/;

export async function setTrialStatus(fd: FormData) {
  if (!(await isAdmin())) return;
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as (typeof TRIAL)[number];
  if (!UUID.test(id) || !TRIAL.includes(status)) return;
  const { error } = await db()!.from("trial_bookings").update({ status }).eq("id", id);
  if (error) console.error("[admin] trial status:", error);
  revalidatePath("/admin");
}

export async function setOrderStatus(fd: FormData) {
  if (!(await isAdmin())) return;
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as (typeof ORDER)[number];
  if (!UUID.test(id) || !ORDER.includes(status)) return;
  const { error } = await db()!
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) console.error("[admin] order status:", error);
  revalidatePath("/admin");
}

const TABLES = { orders: "orders", messages: "contact_messages" } as const;

export async function setArchived(fd: FormData) {
  if (!(await isAdmin())) return;
  const id = String(fd.get("id"));
  const table = TABLES[String(fd.get("table")) as keyof typeof TABLES];
  const archived = fd.get("archived") === "true";
  if (!UUID.test(id) || !table) return;
  const { error } = await db()!.from(table).update({ archived }).eq("id", id);
  if (error) console.error("[admin] archive:", error);
  revalidatePath("/admin");
}
