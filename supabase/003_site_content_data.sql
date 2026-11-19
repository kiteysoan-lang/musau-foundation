-- =====================================================================
-- MIGRATION 003 : champs supplémentaires pour toutes les rubriques éditables
-- À exécuter si vous aviez DÉJÀ exécuté 002_site_content.sql avant cette version.
-- (Une installation neuve avec schema.sql n'en a pas besoin.)
-- =====================================================================
alter table public.site_content
  add column if not exists data jsonb not null default '{}'::jsonb;

-- Recharge le cache de schéma de l'API Supabase
notify pgrst, 'reload schema';
