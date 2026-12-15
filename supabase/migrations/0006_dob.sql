-- Date of birth on every trial booking and sign-up (under 18 needs a parent
-- or guardian, see 0005). Run once in Supabase: SQL editor → paste → Run.
alter table trial_bookings add column if not exists dob date;
alter table orders add column if not exists dob date;
