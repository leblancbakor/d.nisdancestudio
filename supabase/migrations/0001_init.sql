-- D.NIS Dance Studio: bookings, orders, payments, contact messages.
-- Run in Supabase: SQL editor → paste → Run (or `supabase db push`).
-- The site writes with the service-role key from the server only; RLS is on
-- with no public policies, so the anon key can read or write nothing.

create extension if not exists pgcrypto;

create table if not exists trial_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  class_slug text not null,
  class_title text not null,
  class_date date not null,
  start_time text not null,
  status text not null default 'booked' check (status in ('booked', 'attended', 'no_show', 'cancelled'))
);
create unique index if not exists trial_bookings_once
  on trial_bookings (lower(email), class_slug, class_date) where status <> 'cancelled';
create index if not exists trial_bookings_date on trial_bookings (class_date);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  email text not null,
  plan_sku text not null,
  plan_title text not null,
  kind text not null check (kind in ('monthly', 'pass', 'single')),
  amount_cents integer not null check (amount_cents >= 0),
  classes text[] not null default '{}',
  status text not null default 'open'
    check (status in ('open', 'paid', 'active', 'failed', 'canceled', 'expired', 'ended')),
  mollie_customer_id text,
  mollie_payment_id text unique,
  mollie_subscription_id text unique,
  confirmed_at timestamptz
);
create index if not exists orders_email on orders (lower(email));

create table if not exists payments (
  mollie_payment_id text primary key,
  order_id uuid references orders (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null,
  sequence_type text,
  amount_cents integer not null
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text,
  message text not null
);

alter table trial_bookings enable row level security;
alter table orders enable row level security;
alter table payments enable row level security;
alter table contact_messages enable row level security;
