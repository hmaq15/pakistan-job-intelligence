-- Pakistan Job Intelligence
-- Apply via Supabase migrations. Both tables use RLS.
-- The project already has these migrations applied; this file is the full reference schema.

create table if not exists public.pji_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  workspace jsonb not null default '{"opportunities":[],"reports":[],"savedIds":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.pji_workspaces enable row level security;
grant select, insert, update on public.pji_workspaces to authenticated;

drop policy if exists "Users can read their own PJI workspace" on public.pji_workspaces;
create policy "Users can read their own PJI workspace"
on public.pji_workspaces for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own PJI workspace" on public.pji_workspaces;
create policy "Users can insert their own PJI workspace"
on public.pji_workspaces for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own PJI workspace" on public.pji_workspaces;
create policy "Users can update their own PJI workspace"
on public.pji_workspaces for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create table if not exists public.pji_daily_reports (
  report_date date primary key,
  report_title text not null default 'Daily creative job scan',
  payload jsonb not null,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pji_daily_reports enable row level security;
grant select on public.pji_daily_reports to authenticated;

drop policy if exists "Authenticated users can read PJI daily reports" on public.pji_daily_reports;
create policy "Authenticated users can read PJI daily reports"
on public.pji_daily_reports for select to authenticated
using (true);

-- Realtime is used by the website to receive report and workspace changes.
do $$
begin
  alter publication supabase_realtime add table public.pji_workspaces;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.pji_daily_reports;
exception when duplicate_object then null;
end $$;
