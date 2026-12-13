-- =====================================================================
-- FONDATION MUSAU ASBL - Schéma Supabase complet
-- À exécuter dans : Supabase > SQL Editor
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  location text,
  status text not null default 'en_cours' check (status in ('en_cours', 'realise')),
  image_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  excerpt text,
  content text not null,
  image_url text,
  published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 5 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://'),
  client_id uuid not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_posts_created on public.posts(created_at desc);
create index if not exists idx_messages_read on public.messages(is_read);
create index if not exists idx_push_subscriptions_client on public.push_subscriptions(client_id);

-- ---------------------------------------------------------------------
-- 2. FONCTIONS & TRIGGERS
-- ---------------------------------------------------------------------
-- Vérifie si l'utilisateur courant est admin (SECURITY DEFINER évite la récursion RLS)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Mise à jour automatique de updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated on public.projects;
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_posts_updated on public.posts;
create trigger trg_posts_updated before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.posts enable row level security;
alter table public.messages enable row level security;
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from public, anon, authenticated;
grant all on public.push_subscriptions to service_role;

-- PROFILES : chacun lit son profil, les admins lisent et gèrent tout.
-- Aucun utilisateur ne peut modifier son propre rôle (seuls les admins le peuvent).
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete using (public.is_admin());

-- PROJECTS : lecture publique, écriture admin
drop policy if exists "projects_select_public" on public.projects;
create policy "projects_select_public" on public.projects
  for select using (true);

drop policy if exists "projects_insert_admin" on public.projects;
create policy "projects_insert_admin" on public.projects
  for insert with check (public.is_admin());

drop policy if exists "projects_update_admin" on public.projects;
create policy "projects_update_admin" on public.projects
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "projects_delete_admin" on public.projects;
create policy "projects_delete_admin" on public.projects
  for delete using (public.is_admin());

-- POSTS : lecture publique des articles publiés (les admins voient les brouillons)
drop policy if exists "posts_select_public" on public.posts;
create policy "posts_select_public" on public.posts
  for select using (published = true or public.is_admin());

drop policy if exists "posts_insert_admin" on public.posts;
create policy "posts_insert_admin" on public.posts
  for insert with check (public.is_admin());

drop policy if exists "posts_update_admin" on public.posts;
create policy "posts_update_admin" on public.posts
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "posts_delete_admin" on public.posts;
create policy "posts_delete_admin" on public.posts
  for delete using (public.is_admin());

-- MESSAGES : tout visiteur peut envoyer (formulaire de contact), seuls les admins lisent/gèrent
drop policy if exists "messages_insert_public" on public.messages;
create policy "messages_insert_public" on public.messages
  for insert with check (is_read = false);

drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin" on public.messages
  for select using (public.is_admin());

drop policy if exists "messages_update_admin" on public.messages;
create policy "messages_update_admin" on public.messages
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "messages_delete_admin" on public.messages;
create policy "messages_delete_admin" on public.messages
  for delete using (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. STORAGE : bucket public "media" (images des projets et articles)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "media_select_public" on storage.objects;
create policy "media_select_public" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media_insert_admin" on storage.objects;
create policy "media_insert_admin" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_update_admin" on storage.objects;
create policy "media_update_admin" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_delete_admin" on storage.objects;
create policy "media_delete_admin" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------
-- 5. PREMIER ADMINISTRATEUR
-- 1) Créez l'utilisateur dans Supabase > Authentication > Users (Add user)
-- 2) Exécutez ensuite (en remplaçant l'email) :
--
--    update public.profiles set role = 'admin' where email = 'admin@fondationmusau.org';
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- 6. CONTENUS ÉDITABLES (voir aussi 002_site_content.sql)
-- ---------------------------------------------------------------------
-- =====================================================================
-- MIGRATION 002 : contenus éditables du site (section fondatrice, Prix Thérèse Ndelela)
-- À exécuter dans Supabase > SQL Editor (si schema.sql a déjà été exécuté).
-- Prérequis : fonction public.is_admin() créée par schema.sql.
-- =====================================================================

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

-- ---------------------------------------------------------------------
-- 7. ÉVÉNEMENTS ET MUSAU TV (voir aussi 004_events_videos.sql)
-- ---------------------------------------------------------------------
-- =====================================================================
-- MIGRATION 004 : événements à venir + Musau TV (vidéos YouTube)
-- À exécuter dans Supabase > SQL Editor (prérequis : schema.sql, fonctions is_admin et set_updated_at).
-- =====================================================================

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

-- ---------------------------------------------------------------------
-- 8. GALERIE PHOTOS (voir aussi 005_gallery.sql)
-- ---------------------------------------------------------------------
-- =====================================================================
-- MIGRATION 005 : galerie photos (page Prix Thérèse Ndelela)
-- À exécuter dans Supabase > SQL Editor (prérequis : schema.sql, fonction is_admin).
-- Les images sont envoyées dans le bucket Storage "media" (dossier gallery/).
-- =====================================================================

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

-- ---------------------------------------------------------------------
-- 9. LIMITATION DES REQUÊTES PUBLIQUES « ÉCRIRE À MAMAN » (voir 006_maman_assistant.sql)
-- ---------------------------------------------------------------------
create table if not exists public.maman_request_limits (
  client_key text primary key check (client_key ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0
);
create index if not exists idx_maman_request_limits_window
  on public.maman_request_limits(window_started_at);
alter table public.maman_request_limits enable row level security;
revoke all on public.maman_request_limits from public, anon, authenticated;

create or replace function public.consume_maman_request_limit(
  p_client_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  if p_client_key !~ '^[a-f0-9]{64}$'
    or p_max_requests < 1
    or p_window_seconds < 1 then
    raise exception 'Paramètres de limitation invalides.';
  end if;

  delete from public.maman_request_limits
  where window_started_at < now() - interval '24 hours';

  insert into public.maman_request_limits as limits (client_key, window_started_at, request_count)
  values (p_client_key, now(), 1)
  on conflict (client_key) do update
  set window_started_at = case
        when limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then now()
        else limits.window_started_at
      end,
      request_count = case
        when limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1
        else limits.request_count + 1
      end
  returning request_count into current_count;

  return current_count <= p_max_requests;
end;
$$;
revoke all on function public.consume_maman_request_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_maman_request_limit(text, integer, integer) to service_role;

-- Recharge le cache de schéma de l'API Supabase
notify pgrst, 'reload schema';

-- Vérification : le résultat doit afficher exists = true pour chaque table
select t as table_name, to_regclass('public.' || t) is not null as exists
from unnest(array['profiles','projects','posts','messages','push_subscriptions','site_content','events','videos','gallery_photos']) as t;
