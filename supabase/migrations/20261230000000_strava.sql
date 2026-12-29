-- Strava connection. Only the login (OAuth tokens) is stored: activities are fetched on
-- demand and passed to the browser for review, never written to the database.
-- Tables are sealed; only the edge function (service_role) can call these functions.

create table if not exists public.strava_accounts (
  athlete_id    bigint      primary key,
  first_name    text,
  access_token  text        not null,
  refresh_token text        not null,
  expires_at    bigint      not null,
  updated_at    timestamptz not null default now()
);
-- One per connected browser. Only the SHA-256 of the browser's private key is stored.
create table if not exists public.strava_keys (
  key_hash   text        primary key,
  athlete_id bigint      not null references public.strava_accounts (athlete_id) on delete cascade,
  created_at timestamptz not null default now()
);
-- Short-lived, single-use values that tie Strava's redirect back to the browser that started it.
create table if not exists public.strava_states (
  state      text        primary key,
  key_hash   text        not null,
  created_at timestamptz not null default now()
);
alter table public.strava_accounts enable row level security;
alter table public.strava_keys     enable row level security;
alter table public.strava_states   enable row level security;
revoke all on table public.strava_accounts, public.strava_keys, public.strava_states from public, anon, authenticated;

create or replace function public.strava_state_put(p_state text, p_key_hash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.strava_states where created_at < now() - interval '15 minutes';
  insert into public.strava_states (state, key_hash) values (p_state, p_key_hash);
end; $$;

create or replace function public.strava_state_take(p_state text)
returns text language plpgsql security definer set search_path = '' as $$
declare h text;
begin
  delete from public.strava_states
   where state = p_state and created_at >= now() - interval '15 minutes'
  returning key_hash into h;
  return h;
end; $$;

create or replace function public.strava_link(p_key_hash text, p_athlete bigint, p_name text, p_access text, p_refresh text, p_expires bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.strava_accounts (athlete_id, first_name, access_token, refresh_token, expires_at)
  values (p_athlete, p_name, p_access, p_refresh, p_expires)
  on conflict (athlete_id) do update
     set first_name = excluded.first_name, access_token = excluded.access_token,
         refresh_token = excluded.refresh_token, expires_at = excluded.expires_at, updated_at = now();
  insert into public.strava_keys (key_hash, athlete_id) values (p_key_hash, p_athlete)
  on conflict (key_hash) do update set athlete_id = excluded.athlete_id;
end; $$;

create or replace function public.strava_account(p_key_hash text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(a) from public.strava_accounts a
    join public.strava_keys k on k.athlete_id = a.athlete_id
   where k.key_hash = p_key_hash;
$$;

create or replace function public.strava_tokens(p_athlete bigint, p_access text, p_refresh text, p_expires bigint)
returns void language sql security definer set search_path = '' as $$
  update public.strava_accounts set access_token = p_access, refresh_token = p_refresh, expires_at = p_expires, updated_at = now()
   where athlete_id = p_athlete;
$$;

create or replace function public.strava_unlink(p_athlete bigint)
returns void language sql security definer set search_path = '' as $$
  delete from public.strava_accounts where athlete_id = p_athlete;
$$;

revoke all on function public.strava_state_put(text, text), public.strava_state_take(text),
  public.strava_link(text, bigint, text, text, text, bigint), public.strava_account(text),
  public.strava_tokens(bigint, text, text, bigint), public.strava_unlink(bigint)
  from public, anon, authenticated;
grant execute on function public.strava_state_put(text, text), public.strava_state_take(text),
  public.strava_link(text, bigint, text, text, text, bigint), public.strava_account(text),
  public.strava_tokens(bigint, text, text, bigint), public.strava_unlink(bigint)
  to service_role;
