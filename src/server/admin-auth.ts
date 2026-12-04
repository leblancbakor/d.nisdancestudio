import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Password-protected /admin for the studio. One shared password
// (ADMIN_PASSWORD in Vercel); the cookie holds an expiry signed with it, so
// changing the password logs everyone out.

export const ADMIN_COOKIE = "dnis_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const adminConfigured = () => password().length >= 8;

const sign = (exp: string) => createHmac("sha256", `dnis-admin:${password()}`).update(exp).digest("base64url");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkPassword(input: string) {
  return adminConfigured() && same(input, password());
}

export function sessionToken() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return { value: `${exp}.${sign(exp)}`, maxAge: MAX_AGE };
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const raw = (await cookies()).get(ADMIN_COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return same(sig, sign(exp));
}
