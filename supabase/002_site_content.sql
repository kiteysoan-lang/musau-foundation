-- =====================================================================
-- MIGRATION 002 : contenus éditables du site (section fondatrice, Prix Thérèse Ndelela)
-- À exécuter dans Supabase > SQL Editor (si schema.sql a déjà été exécuté).
-- Prérequis : fonction public.is_admin() créée par schema.sql.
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

create table if not exists public.site_content (
  key text primary key,
  title text,
  subtitle text,
  content text,
  quote text,
  image_url text,
  data jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_content_updated on public.site_content;
create trigger trg_site_content_updated before update on public.site_content
  for each row execute function public.set_updated_at();

alter table public.site_content enable row level security;

drop policy if exists "site_content_select_public" on public.site_content;
create policy "site_content_select_public" on public.site_content
  for select using (true);

drop policy if exists "site_content_insert_admin" on public.site_content;
create policy "site_content_insert_admin" on public.site_content
  for insert with check (public.is_admin());

drop policy if exists "site_content_update_admin" on public.site_content;
create policy "site_content_update_admin" on public.site_content
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "site_content_delete_admin" on public.site_content;
create policy "site_content_delete_admin" on public.site_content
  for delete using (public.is_admin());

-- Contenus de départ (modifiables ensuite depuis /admin/contenus)
insert into public.site_content (key, title, subtitle, content) values
(
  'founder',
  'Maman Nathalie Musau',
  'Fondatrice de la Fondation Musau',
  $$À l'âge de deux ans, Nathalie Musau perd l'usage de ses membres inférieurs à cause de la poliomyélite. Très tôt, elle apprend à vivre et à avancer autrement.

De cette épreuve est née une conviction : le handicap n'est pas une fin, et personne ne devrait y faire face seul. Soutenue par sa famille, elle a choisi de consacrer sa vie aux personnes en situation de handicap et à celles qui les accompagnent.

Aujourd'hui, à travers la Fondation Musau, elle tend la main à celles et ceux qui ont besoin qu'on croie en eux.$$
),
(
  'prize',
  'Prix Thérèse Ndelela',
  'Honorer les mamans qui ne baissent jamais les bras',
  $$Le Prix Thérèse Ndelela porte le nom de la mère de Maman Nathalie Musau. Lorsque la poliomyélite a privé sa fille de l'usage de ses jambes, Thérèse Ndelela n'a pas baissé les bras. Elle l'a soutenue, jour après jour, jusqu'à ce qu'elle devienne autonome.

Par ce prix, Maman Nathalie Musau rend hommage à sa mère et, à travers elle, à toutes les mamans qui prennent en charge des enfants à mobilité réduite jusqu'à les rendre autonomes.

Leur courage, souvent silencieux, mérite d'être vu, reconnu et célébré.$$
)
on conflict (key) do nothing;

-- Recharge le cache de schéma de l'API Supabase
notify pgrst, 'reload schema';
