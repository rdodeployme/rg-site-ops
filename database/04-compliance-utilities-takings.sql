-- RG Site Ops — v4: compliance registers, utilities, takings, settings
-- Additive only. Every new table sits behind the same approved-staff rule.

alter table public.streams add column if not exists m3_per_t numeric;
alter table public.streams add column if not exists location text;
alter table public.streams add column if not exists rpw boolean default false;
alter table public.sites   add column if not exists storage_limit_m3 numeric;
alter table public.dockets add column if not exists council text;
alter table public.dockets add column if not exists tracker_ref text;

create table if not exists public.settings (id text primary key, value text,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.nonconform (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  description text, docket_no text, location text, status text, removed_ts timestamptz,
  destination text, ref text, by_name text, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.incidents (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  type text, description text, epa_notify text, epa_ref text, epa_ts timestamptz, actions text, status text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.checks (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  kind text, result text, next_due timestamptz, notes text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.meters (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  utility text, reading numeric, notes text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.takings (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  cash numeric, card numeric, notes text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

do $$
declare t text;
begin
  foreach t in array array['settings','nonconform','incidents','checks','meters','takings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='staff_all') then
      execute format('create policy staff_all on public.%I for all to authenticated using (public.is_site_staff()) with check (public.is_site_staff())', t);
    end if;
  end loop;
end $$;
