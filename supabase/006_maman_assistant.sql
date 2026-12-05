-- Limite les appels publics à l'assistant IA et au formulaire « Écrire à Maman ».
-- Les identifiants client sont hachés côté serveur et ne sont jamais stockés en clair.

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

notify pgrst, 'reload schema';
