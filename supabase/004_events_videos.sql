-- =====================================================================
-- MIGRATION 004 : événements à venir + Musau TV (vidéos YouTube)
-- À exécuter dans Supabase > SQL Editor (prérequis : schema.sql, fonctions is_admin et set_updated_at).
-- =====================================================================

-- Prérequis (sans effet si déjà présents) : rendent ce script utilisable seul
create extension if not exists "pgcrypto";

create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  image_url text,
  link_url text,
  published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_events_starts on public.events(starts_at);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null unique check (char_length(youtube_id) = 11),
  title text not null,
  description text,
  category text not null default 'Général',
  featured boolean not null default false,
  published boolean not null default true,
  source text not null default 'manual' check (source in ('manual', 'youtube')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_videos_published_at on public.videos(published_at desc);

drop trigger if exists trg_events_updated on public.events;
create trigger trg_events_updated before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;
alter table public.videos enable row level security;

-- EVENTS : lecture publique des événements publiés, écriture admin
drop policy if exists "events_select_public" on public.events;
create policy "events_select_public" on public.events
  for select using (published = true or public.is_admin());
drop policy if exists "events_insert_admin" on public.events;
create policy "events_insert_admin" on public.events
  for insert with check (public.is_admin());
drop policy if exists "events_update_admin" on public.events;
create policy "events_update_admin" on public.events
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "events_delete_admin" on public.events;
create policy "events_delete_admin" on public.events
  for delete using (public.is_admin());

-- VIDEOS : lecture publique des vidéos publiées, écriture admin
drop policy if exists "videos_select_public" on public.videos;
create policy "videos_select_public" on public.videos
  for select using (published = true or public.is_admin());
drop policy if exists "videos_insert_admin" on public.videos;
create policy "videos_insert_admin" on public.videos
  for insert with check (public.is_admin());
drop policy if exists "videos_update_admin" on public.videos;
create policy "videos_update_admin" on public.videos
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "videos_delete_admin" on public.videos;
create policy "videos_delete_admin" on public.videos
  for delete using (public.is_admin());

-- Recharge le cache de schéma de l'API Supabase
notify pgrst, 'reload schema';
