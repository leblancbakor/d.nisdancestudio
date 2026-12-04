-- Phone number on sign-ups, and newsletter opt-in on trial bookings and
-- sign-ups. Run once in Supabase: SQL editor → paste → Run.
alter table orders add column if not exists phone text;
alter table orders add column if not exists newsletter boolean not null default false;
alter table trial_bookings add column if not exists newsletter boolean not null default false;
