import Link from "next/link";
import { Suspense } from "react";
import { adminConfigured, isAdmin } from "@/server/admin-auth";
import { db } from "@/server/db";
import { CopyEmails } from "./CopyEmails";
import { LoginForm } from "./LoginForm";
import { logout, setArchived, setOrderStatus, setTrialStatus } from "./actions";

type Search = Promise<{ tab?: string; past?: string; archived?: string }>;

const TABS = [
  { id: "trials", label: "Trial classes" },
  { id: "signups", label: "Sign-ups" },
  { id: "messages", label: "Messages" },
  { id: "newsletter", label: "Newsletter" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const TZ = "Europe/Amsterdam";
const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
const day = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T00:00:00Z`));
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
const euro = (cents: number) =>
  `€${(cents / 100).toFixed(2).replace(".", ",")}`;

export default function AdminPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="selectable mx-auto flex min-h-svh w-full max-w-[1100px] flex-col gap-8 px-gutter py-10 md:px-gutter-lg md:py-14">
      <Suspense fallback={<p className="t-label text-faint">Loading…</p>}>
        <Gate searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Gate({ searchParams }: { searchParams: Search }) {
  if (!adminConfigured()) {
    return (
      <Notice
        title="Not set up yet"
        body="Add ADMIN_PASSWORD (at least 8 characters) to the environment variables in Vercel and redeploy."
      />
    );
  }
  if (!(await isAdmin())) {
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-8">
        <h1 className="t-display text-3xl md:text-5xl">Sign-ups</h1>
        <LoginForm />
      </div>
    );
  }
  const sb = db();
  if (!sb)
    return (
      <Notice
        title="No database"
        body="Supabase isn't connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)."
      />
    );

  const { tab: rawTab, past, archived } = await searchParams;
  const tab: Tab = TABS.some((t) => t.id === rawTab)
    ? (rawTab as Tab)
    : "trials";

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <h1 className="t-display text-3xl md:text-5xl">Sign-ups</h1>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/" className="link-underline">
            Website
          </Link>
          <form action={logout}>
            <button type="submit" className="link-underline">
              Log out
            </button>
          </form>
        </div>
      </header>

      <nav
        aria-label="Sections"
        className="no-scrollbar -mx-gutter flex gap-2 overflow-x-auto px-gutter md:mx-0 md:px-0"
      >
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            aria-current={t.id === tab ? "page" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm tracking-[0.08em] ${
              t.id === tab
                ? "border-sky bg-sky text-ground"
                : "border-hairline text-white hover:border-sky"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "trials" ? (
        <Trials showPast={past === "1"} />
      ) : tab === "signups" ? (
        <Signups archived={archived === "1"} />
      ) : tab === "newsletter" ? (
        <Newsletter />
      ) : (
        <Messages archived={archived === "1"} />
      )}
    </>
  );
}

/* ---------- Trial classes: upcoming, grouped by date ---------- */

type Trial = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  class_title: string;
  class_date: string;
  start_time: string;
  status: "booked" | "attended" | "no_show" | "cancelled";
  newsletter?: boolean;
};

async function Trials({ showPast }: { showPast: boolean }) {
  const t = today();
  let q = db()!.from("trial_bookings").select("*").limit(300);
  q = showPast
    ? q.lt("class_date", t).order("class_date", { ascending: false })
    : q.gte("class_date", t).order("class_date");
  const { data, error } = await q.order("start_time");
  if (error) return <Notice title="Couldn't load" body={error.message} />;
  const rows = (data ?? []) as Trial[];

  const byDate = new Map<string, Trial[]>();
  for (const r of rows)
    byDate.set(r.class_date, [...(byDate.get(r.class_date) ?? []), r]);

  return (
    <section className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {showPast ? "Past trial classes" : "Upcoming trial classes"}:{" "}
          {rows.filter((r) => r.status !== "cancelled").length}
        </p>
        <Link
          href={showPast ? "/admin?tab=trials" : "/admin?tab=trials&past=1"}
          className="link-underline text-sm"
        >
          {showPast ? "Show upcoming" : "Show past"}
        </Link>
      </div>
      {!rows.length ? (
        <Empty
          text={
            showPast
              ? "No past trial classes."
              : "No upcoming trial classes yet."
          }
        />
      ) : null}
      {[...byDate].map(([date, list]) => (
        <div key={date} className="flex flex-col gap-3">
          <h2 className="t-display text-lg text-sky md:text-xl">{day(date)}</h2>
          <ul className="flex flex-col">
            {list.map((r) => (
              <li
                key={r.id}
                className={`flex flex-col gap-3 border-t border-hairline py-4 md:flex-row md:items-center md:justify-between ${r.status === "cancelled" ? "opacity-50" : ""}`}
              >
                <div className="flex flex-col gap-1">
                  <p className="text-base text-white">
                    {r.name}{" "}
                    <span className="text-faint">
                      · {r.start_time} {r.class_title}
                    </span>
                  </p>
                  <p className="text-sm normal-case text-muted">
                    <a href={`mailto:${r.email}`} className="hover:text-sky">
                      {r.email}
                    </a>
                    {r.phone ? (
                      <>
                        {" · "}
                        <a href={waLink(r.phone)} className="hover:text-sky">
                          {r.phone}
                        </a>
                      </>
                    ) : null}
                    {r.newsletter ? <NewsTag /> : null}
                  </p>
                  <p className="text-xs text-faint">
                    Booked {when(r.created_at)}
                  </p>
                </div>
                <StatusButtons
                  action={setTrialStatus}
                  id={r.id}
                  current={r.status}
                  options={[
                    ["booked", "Booked"],
                    ["attended", "Came"],
                    ["no_show", "No-show"],
                    ["cancelled", "Cancelled"],
                  ]}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* ---------- Archive ---------- */

/** Rows of a table, filtered on archived. Before migration 0002 the column
 *  doesn't exist yet: then everything is listed and archiving is off. */
async function listWithArchive<T>(
  table: "orders" | "contact_messages",
  archived: boolean,
  limit: number,
) {
  const base = () =>
    db()!
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
  const res = await base().eq("archived", archived);
  if (!res.error)
    return { rows: (res.data ?? []) as T[], error: null, canArchive: true };
  if (res.error.code === "42703" || /archived/.test(res.error.message)) {
    const all = await base();
    return {
      rows: archived ? [] : ((all.data ?? []) as T[]),
      error: all.error?.message ?? null,
      canArchive: false,
    };
  }
  return { rows: [] as T[], error: res.error.message, canArchive: false };
}

function ArchiveToggle({
  tab,
  archived,
  count,
  canArchive,
}: {
  tab: string;
  archived: boolean;
  count: string;
  canArchive: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted">{count}</p>
      {canArchive ? (
        <Link
          href={archived ? `/admin?tab=${tab}` : `/admin?tab=${tab}&archived=1`}
          className="link-underline text-sm"
        >
          {archived ? "Back to the list" : "Show archived"}
        </Link>
      ) : (
        <p className="text-xs normal-case text-faint">
          Archive: run supabase/migrations/0002_archive.sql once in Supabase.
        </p>
      )}
    </div>
  );
}

function ArchiveButton({
  table,
  id,
  archived,
}: {
  table: "orders" | "messages";
  id: string;
  archived: boolean;
}) {
  return (
    <form action={setArchived}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="table" value={table} />
      <input
        type="hidden"
        name="archived"
        value={archived ? "false" : "true"}
      />
      <button
        type="submit"
        className="link-underline text-xs tracking-[0.08em] text-white/70 hover:text-white"
      >
        {archived ? "Restore" : "Archive"}
      </button>
    </form>
  );
}

/* ---------- Sign-ups (orders) ---------- */

type Order = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  plan_title: string;
  kind: "monthly" | "pass" | "single";
  amount_cents: number;
  classes: string[] | null;
  status: string;
  mollie_payment_id: string | null;
  phone?: string | null;
  newsletter?: boolean;
};

const ORDER_LABEL: Record<string, string> = {
  open: "Not paid yet",
  paid: "Paid",
  active: "Active (monthly)",
  failed: "Payment failed",
  canceled: "Cancelled",
  expired: "Payment expired",
  ended: "Ended",
};

async function Signups({ archived }: { archived: boolean }) {
  const { rows, error, canArchive } = await listWithArchive<Order>(
    "orders",
    archived,
    300,
  );
  if (error) return <Notice title="Couldn't load" body={error} />;
  const unpaid = rows.filter((r) => r.status === "open").length;

  return (
    <section className="flex flex-col gap-6">
      <ArchiveToggle
        tab="signups"
        archived={archived}
        canArchive={canArchive}
        count={
          archived
            ? `${rows.length} archived`
            : `${rows.length} sign-ups${unpaid ? ` · ${unpaid} not paid yet` : ""}`
        }
      />
      {!rows.length ? (
        <Empty text={archived ? "Nothing archived." : "No sign-ups yet."} />
      ) : null}
      <ul className="flex flex-col">
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex flex-col gap-3 border-t border-hairline py-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex flex-col gap-1">
              <p className="text-base text-white">
                {r.name}{" "}
                <span className="text-faint">
                  · {r.plan_title} · {euro(r.amount_cents)}
                </span>
              </p>
              <p className="text-sm normal-case text-muted">
                <a href={`mailto:${r.email}`} className="hover:text-sky">
                  {r.email}
                </a>
                {r.phone ? (
                  <>
                    {" · "}
                    <a href={waLink(r.phone)} className="hover:text-sky">
                      {r.phone}
                    </a>
                  </>
                ) : null}
                {r.newsletter ? <NewsTag /> : null}
              </p>
              {r.classes?.length ? (
                <p className="text-sm text-muted">{r.classes.join(", ")}</p>
              ) : null}
              <p className="text-xs text-faint">
                Signed up {when(r.created_at)} ·{" "}
                {r.mollie_payment_id ? "online payment" : "by email"} ·{" "}
                <span
                  className={
                    r.status === "open" ||
                    r.status === "failed" ||
                    r.status === "expired"
                      ? "text-sky"
                      : ""
                  }
                >
                  {ORDER_LABEL[r.status] ?? r.status}
                </span>
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <StatusButtons
                action={setOrderStatus}
                id={r.id}
                current={r.status}
                options={
                  r.kind === "monthly"
                    ? [
                        ["open", "Not paid"],
                        ["active", "Paid / active"],
                        ["ended", "Stopped"],
                        ["canceled", "Cancelled"],
                      ]
                    : [
                        ["open", "Not paid"],
                        ["paid", "Paid"],
                        ["canceled", "Cancelled"],
                      ]
                }
              />
              {canArchive ? (
                <ArchiveButton table="orders" id={r.id} archived={archived} />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Contact messages ---------- */

type Message = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
};

async function Messages({ archived }: { archived: boolean }) {
  const { rows, error, canArchive } = await listWithArchive<Message>(
    "contact_messages",
    archived,
    200,
  );
  if (error) return <Notice title="Couldn't load" body={error} />;
  return (
    <section className="flex flex-col gap-6">
      <ArchiveToggle
        tab="messages"
        archived={archived}
        canArchive={canArchive}
        count={`${rows.length} ${archived ? "archived" : "messages"}`}
      />
      {!rows.length ? (
        <Empty text={archived ? "Nothing archived." : "No messages yet."} />
      ) : null}
      <ul className="flex flex-col">
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex flex-col gap-2 border-t border-hairline py-5"
          >
            <p className="text-base text-white">
              {r.name}{" "}
              <span className="text-faint">· {when(r.created_at)}</span>
            </p>
            {r.subject ? <p className="text-sm text-sky">{r.subject}</p> : null}
            <p className="whitespace-pre-wrap text-[15px] normal-case leading-[1.6] text-muted">
              {r.message}
            </p>
            <a
              href={`mailto:${r.email}?subject=${encodeURIComponent(`Re: ${r.subject || "your message"}`)}`}
              className="link-underline self-start text-sm normal-case"
            >
              Reply to {r.email}
            </a>
            {canArchive ? (
              <ArchiveButton table="messages" id={r.id} archived={archived} />
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Newsletter: everyone who opted in ---------- */

async function Newsletter() {
  const sb = db()!;
  const [t, o] = await Promise.all([
    sb
      .from("trial_bookings")
      .select("name, email, created_at")
      .eq("newsletter", true)
      .order("created_at", { ascending: false })
      .limit(1000),
    sb
      .from("orders")
      .select("name, email, created_at")
      .eq("newsletter", true)
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);
  const missing = [t.error, o.error].find(
    (e) => e && (e.code === "42703" || /newsletter/.test(e.message)),
  );
  if (missing) {
    return (
      <Notice
        title="One step left"
        body="Run supabase/migrations/0003_phone_newsletter.sql once in Supabase to collect newsletter sign-ups."
      />
    );
  }
  const err = t.error || o.error;
  if (err) return <Notice title="Couldn't load" body={err.message} />;

  // One row per email address, newest first.
  const seen = new Map<
    string,
    { name: string; email: string; created_at: string }
  >();
  for (const r of [...(t.data ?? []), ...(o.data ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )) {
    const key = r.email.toLowerCase();
    if (!seen.has(key)) seen.set(key, r);
  }
  const rows = [...seen.values()];

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {rows.length} people want the newsletter
        </p>
        {rows.length ? <CopyEmails emails={rows.map((r) => r.email)} /> : null}
      </div>
      {!rows.length ? (
        <Empty text="Nobody yet. The tick box is on the trial and sign-up forms." />
      ) : null}
      <ul className="flex flex-col">
        {rows.map((r) => (
          <li
            key={r.email}
            className="flex flex-col gap-1 border-t border-hairline py-3 md:flex-row md:items-center md:justify-between"
          >
            <p className="text-base text-white">{r.name}</p>
            <p className="text-sm normal-case text-muted">
              {r.email}{" "}
              <span className="text-faint">· {when(r.created_at)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Bits ---------- */

const waLink = (phone: string) =>
  `https://wa.me/${phone
    .replace(/[^\d+]/g, "")
    .replace(/^\+/, "")
    .replace(/^0/, "31")}`;

function NewsTag() {
  return (
    <span className="ml-2 rounded-full border border-sky/60 px-2 py-0.5 text-[10px] tracking-[0.1em] text-sky">
      Newsletter
    </span>
  );
}

function StatusButtons({
  action,
  id,
  current,
  options,
}: {
  action: (fd: FormData) => Promise<void>;
  id: string;
  current: string;
  options: [string, string][];
}) {
  return (
    <form action={action} className="flex flex-wrap gap-2">
      <input type="hidden" name="id" value={id} />
      {options.map(([value, label]) => (
        <button
          key={value}
          type="submit"
          name="status"
          value={value}
          aria-pressed={current === value}
          className={`rounded-full border px-3 py-1.5 text-xs tracking-[0.08em] transition-colors ${
            current === value
              ? "border-sky bg-sky text-ground"
              : "border-hairline text-white/80 hover:border-sky hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </form>
  );
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col gap-3 py-10">
      <h1 className="t-display text-2xl md:text-4xl">{title}</h1>
      <p className="text-base normal-case text-muted">{body}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="border-t border-hairline py-8 text-sm text-faint">{text}</p>
  );
}
