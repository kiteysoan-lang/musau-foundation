-- Push subscriptions are only managed by the push-notifications Edge Function.
create table if not exists public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://'),
  client_id uuid not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_client
  on public.push_subscriptions(client_id);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from public, anon, authenticated;
grant all on public.push_subscriptions to service_role;

notify pgrst, 'reload schema';
