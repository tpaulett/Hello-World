-- Cross-device sync for the Colorado hiking tracker.
--
-- One JSON document per secret "sync code". The code is never stored: only its
-- SHA-256 hash is, so a database leak does not reveal anyone's code. Nobody can read or
-- write the table directly (RLS on, no policies, no grants); the app uses only the
-- three functions below, each of which needs the correct code.
--
-- Writes are optimistic: sync_push only succeeds when the caller's base version is
-- still current, otherwise it hands back the newer document so the client can merge.

create table if not exists public.sync_lists (
  code_hash  text primary key,
  doc        jsonb       not null,
  version    integer     not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sync_lists enable row level security;
revoke all on table public.sync_lists from public, anon, authenticated;

-- ── helpers (not callable from the API) ────────────────────────────────────
create or replace function public.sync_hash(p_code text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_code is null or p_code !~ '^[A-Za-z0-9_-]{24,64}$' then
    raise exception 'invalid sync code' using errcode = '22023';
  end if;
  return encode(sha256(convert_to(p_code, 'utf8')), 'hex');
end;
$$;

create or replace function public.sync_check_doc(p_doc jsonb)
returns void
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_doc is null
     or jsonb_typeof(p_doc) <> 'object'
     or jsonb_typeof(p_doc -> 'trails') is distinct from 'array'
     or jsonb_typeof(p_doc -> 'logs')   is distinct from 'array' then
    raise exception 'invalid document' using errcode = '22023';
  end if;
  if jsonb_array_length(p_doc -> 'trails') > 5000
     or jsonb_array_length(p_doc -> 'logs') > 50000
     or octet_length(p_doc::text) > 3000000 then
    raise exception 'document too large' using errcode = '54000';
  end if;
end;
$$;

-- ── public API ─────────────────────────────────────────────────────────────
-- Create a new list. { ok: true, version } or { ok: false, exists: true }.
create or replace function public.sync_create(p_code text, p_doc jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  h text := public.sync_hash(p_code);
begin
  perform public.sync_check_doc(p_doc);
  insert into public.sync_lists (code_hash, doc) values (h, p_doc)
  on conflict (code_hash) do nothing;
  if not found then
    return jsonb_build_object('ok', false, 'exists', true);
  end if;
  return jsonb_build_object('ok', true, 'version', 1);
end;
$$;

-- Fetch a list. Pass the version you already have to skip re-downloading it.
--   { found: false } | { found: true, unchanged: true, version } | { found: true, version, doc, updated_at }
create or replace function public.sync_pull(p_code text, p_since integer default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  h text := public.sync_hash(p_code);
  r record;
begin
  select version, doc, updated_at into r from public.sync_lists where code_hash = h;
  if not found then
    return jsonb_build_object('found', false);
  end if;
  if p_since is not null and p_since = r.version then
    return jsonb_build_object('found', true, 'unchanged', true, 'version', r.version);
  end if;
  return jsonb_build_object('found', true, 'version', r.version, 'doc', r.doc, 'updated_at', r.updated_at);
end;
$$;

-- Save a list if p_base is still the current version.
--   { ok: true, version } | { ok: false, conflict: true, version, doc } | { ok: false, notfound: true }
create or replace function public.sync_push(p_code text, p_doc jsonb, p_base integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  h text := public.sync_hash(p_code);
  v integer;
  r record;
begin
  perform public.sync_check_doc(p_doc);
  update public.sync_lists
     set doc = p_doc, version = version + 1, updated_at = now()
   where code_hash = h and version = p_base
  returning version into v;
  if found then
    return jsonb_build_object('ok', true, 'version', v);
  end if;
  select version, doc into r from public.sync_lists where code_hash = h;
  if not found then
    return jsonb_build_object('ok', false, 'notfound', true);
  end if;
  return jsonb_build_object('ok', false, 'conflict', true, 'version', r.version, 'doc', r.doc);
end;
$$;

revoke all on function public.sync_hash(text)                    from public, anon, authenticated;
revoke all on function public.sync_check_doc(jsonb)              from public, anon, authenticated;
revoke all on function public.sync_create(text, jsonb)           from public;
revoke all on function public.sync_pull(text, integer)           from public;
revoke all on function public.sync_push(text, jsonb, integer)    from public;
grant execute on function public.sync_create(text, jsonb)        to anon, authenticated;
grant execute on function public.sync_pull(text, integer)        to anon, authenticated;
grant execute on function public.sync_push(text, jsonb, integer) to anon, authenticated;
