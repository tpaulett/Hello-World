-- Private cloud copy of one Strava athlete's own data (imported activities, goals, plan).
-- Sealed like the other tables: only the edge function (service_role) can reach it, and it
-- only hands a row to a browser that is connected to that athlete's Strava account.
-- Not tied to strava_accounts by a foreign key, so disconnecting doesn't erase the copy.
create table if not exists public.strava_vault (
  athlete_id bigint      primary key,
  doc        jsonb,                                  -- null after the owner deletes the copy
  version    integer     not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.strava_vault enable row level security;
revoke all on table public.strava_vault from public, anon, authenticated;

create or replace function public.strava_vault_get(p_athlete bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('version', version, 'doc', doc, 'updated_at', updated_at)
    from public.strava_vault where athlete_id = p_athlete;
$$;

-- Saves only if nobody else saved since p_base; returns the new version, or null on a clash.
create or replace function public.strava_vault_put(p_athlete bigint, p_doc jsonb, p_base integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  if p_base = 0 then
    insert into public.strava_vault (athlete_id, doc) values (p_athlete, p_doc)
    on conflict (athlete_id) do nothing returning version into v;
  else
    update public.strava_vault set doc = p_doc, version = version + 1, updated_at = now()
     where athlete_id = p_athlete and version = p_base returning version into v;
  end if;
  return v;
end; $$;

create or replace function public.strava_vault_delete(p_athlete bigint)
returns void language sql security definer set search_path = '' as $$
  update public.strava_vault set doc = null, version = version + 1, updated_at = now() where athlete_id = p_athlete;
$$;

revoke all on function public.strava_vault_get(bigint), public.strava_vault_put(bigint, jsonb, integer), public.strava_vault_delete(bigint)
  from public, anon, authenticated;
grant execute on function public.strava_vault_get(bigint), public.strava_vault_put(bigint, jsonb, integer), public.strava_vault_delete(bigint)
  to service_role;
