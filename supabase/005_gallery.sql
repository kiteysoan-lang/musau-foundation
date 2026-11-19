-- =====================================================================
-- MIGRATION 005 : galerie photos (page Prix Thérèse Ndelela)
-- À exécuter dans Supabase > SQL Editor (prérequis : schema.sql, fonction is_admin).
-- Les images sont envoyées dans le bucket Storage "media" (dossier gallery/).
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

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  gallery text not null default 'prize',
  image_url text not null,
  caption text check (char_length(caption) <= 200),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_gallery_photos_order on public.gallery_photos(gallery, position);

alter table public.gallery_photos enable row level security;

drop policy if exists "gallery_select_public" on public.gallery_photos;
create policy "gallery_select_public" on public.gallery_photos
  for select using (true);
drop policy if exists "gallery_insert_admin" on public.gallery_photos;
create policy "gallery_insert_admin" on public.gallery_photos
  for insert with check (public.is_admin());
drop policy if exists "gallery_update_admin" on public.gallery_photos;
create policy "gallery_update_admin" on public.gallery_photos
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "gallery_delete_admin" on public.gallery_photos;
create policy "gallery_delete_admin" on public.gallery_photos
  for delete using (public.is_admin());

-- Recharge le cache de schéma de l'API Supabase
notify pgrst, 'reload schema';

-- Vérification : le résultat doit afficher exists = true pour chaque table
select t as table_name, to_regclass('public.' || t) is not null as exists
from unnest(array['profiles','projects','posts','messages','site_content','events','videos','gallery_photos']) as t;
