-- Visitor stats for /admin. Cookieless: no IP addresses or cookies are
-- stored; a visitor is a daily-changing anonymous hash.
-- Run once in Supabase: SQL editor → paste → Run.
create table if not exists page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null,
  referrer text,
  device text,
  country text,
  visitor text
);
create index if not exists page_views_created_at on page_views (created_at desc);
alter table page_views enable row level security;
