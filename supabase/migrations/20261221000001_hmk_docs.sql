-- Her Magical Kingdom / For You Verse: Supabase document store for the trusted /api/v1 command API.
-- Browsers authenticate with Supabase Auth and never query this table directly.
-- Only the server identity (direct Postgres connection or service_role) reads and writes rows.
create table if not exists public.hmk_docs (
  path text primary key check (char_length(path) between 1 and 300),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.hmk_docs enable row level security;

-- No RLS policies on purpose: anon/authenticated are denied by default.
revoke all on table public.hmk_docs from public, anon, authenticated;
grant select, insert, update on table public.hmk_docs to service_role;

comment on table public.hmk_docs is 'Private game state (profiles, answers, questions, invitations, receipts). API-only.';
