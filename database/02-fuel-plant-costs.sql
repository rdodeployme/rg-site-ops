-- RG Site Ops — v2: fuel, plant & fleet, maintenance, costs, labour, price list
-- Additive only: new columns and new tables. Nothing existing is dropped or changed.

alter table public.sites    add column if not exists fuel_tank_l numeric;
alter table public.streams  add column if not exists rate numeric;
alter table public.streams  add column if not exists rate_unit text;
alter table public.dockets  add column if not exists items int;
alter table public.outbound add column if not exists revenue numeric;
alter table public.outbound add column if not exists cost numeric;

create table if not exists public.assets (
  id text primary key, site_id text references public.sites(id), name text not null, type text, ident text,
  fuel_type text, meter_unit text default 'h', meter numeric, service_every numeric, last_service numeric,
  active boolean default true, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.fuel (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null, kind text not null,
  asset_id text references public.assets(id), litres numeric, price_l numeric, total numeric, fuel_type text,
  supplier text, ref text, meter numeric, by_name text, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.maintenance (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  asset_id text references public.assets(id), kind text, status text, meter numeric, downtime numeric,
  parts_cost numeric, labour_cost numeric, vendor text, by_name text, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.costs (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  category text, description text, supplier text, amount numeric, ref text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.labour (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  staff_name text, role text, hours numeric, rate numeric, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create index if not exists fuel_site_ts on public.fuel(site_id, ts);
create index if not exists maintenance_site_ts on public.maintenance(site_id, ts);
create index if not exists costs_site_ts on public.costs(site_id, ts);
create index if not exists labour_site_ts on public.labour(site_id, ts);

-- Same rule as every other table: signed-in staff only, nothing for the public role
do $$
declare t text;
begin
  foreach t in array array['assets','fuel','maintenance','costs','labour'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='staff_all') then
      execute format('create policy staff_all on public.%I for all to authenticated using (true) with check (true)', t);
    end if;
  end loop;
end $$;
