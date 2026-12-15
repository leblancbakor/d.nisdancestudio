-- Under-18 sign-ups: a parent or legal guardian signs them up. Adds the
-- guardian's details to trial bookings and sign-ups.
-- Run once in Supabase: SQL editor → paste → Run.
alter table trial_bookings add column if not exists is_minor boolean not null default false;
alter table trial_bookings add column if not exists guardian_name text;
alter table trial_bookings add column if not exists guardian_email text;
alter table trial_bookings add column if not exists guardian_phone text;
alter table trial_bookings add column if not exists guardian_consent_at timestamptz;

alter table orders add column if not exists is_minor boolean not null default false;
alter table orders add column if not exists guardian_name text;
alter table orders add column if not exists guardian_email text;
alter table orders add column if not exists guardian_phone text;
alter table orders add column if not exists guardian_consent_at timestamptz;

create index if not exists trial_bookings_minor_idx on trial_bookings (created_at desc) where is_minor;
create index if not exists orders_minor_idx on orders (created_at desc) where is_minor;
