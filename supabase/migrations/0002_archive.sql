-- Archive for /admin: handled messages and sign-ups move out of the main
-- list but stay in the database. Run once in Supabase: SQL editor → paste → Run.
alter table contact_messages add column if not exists archived boolean not null default false;
alter table orders add column if not exists archived boolean not null default false;
