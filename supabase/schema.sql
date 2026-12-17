-- Pakistan Job Intelligence: private, per-user workspace storage.
-- Run this entire script in Supabase SQL Editor.

create table if not exists public.pji_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  workspace jsonb not null default '{"opportunities":[],"reports":[],"savedIds":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.pji_workspaces enable row level security;

drop policy if exists "Users can read their own PJI workspace" on public.pji_workspaces;
create policy "Users can read their own PJI workspace"
on public.pji_workspaces for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own PJI workspace" on public.pji_workspaces;
create policy "Users can insert their own PJI workspace"
on public.pji_workspaces for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own PJI workspace" on public.pji_workspaces;
create policy "Users can update their own PJI workspace"
on public.pji_workspaces for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Enable Realtime for cross-device updates.
do $$
begin
  alter publication supabase_realtime add table public.pji_workspaces;
exception when duplicate_object then null;
end $$;

