-- FluentPath Optional Cloud Sync Schema for Supabase
-- Run this once inside Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.fluentpath_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.fluentpath_backups enable row level security;

drop policy if exists "Users can read own backup" on public.fluentpath_backups;
create policy "Users can read own backup"
  on public.fluentpath_backups
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own backup" on public.fluentpath_backups;
create policy "Users can insert own backup"
  on public.fluentpath_backups
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own backup" on public.fluentpath_backups;
create policy "Users can update own backup"
  on public.fluentpath_backups
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
