-- RG Site Ops — database schema
-- Every table: signed-in staff can read and write; nobody else can see anything.

create table if not exists public.sites (
  id text primary key, name text not null, address text,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.streams (
  id text primary key, name text not null, grp text, path text default 'recycle',
  cap numeric, fee text, sort int default 0,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.accounts (
  id text primary key, name text not null, type text,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.staff (
  id text primary key, name text not null,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.dests (
  id text primary key, name text not null,
  created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.dockets (
  id text primary key, site_id text references public.sites(id), no text, ts timestamptz not null,
  atype text, account text, rego text, veh text, stream_id text references public.streams(id),
  gross numeric, tare numeric, vol numeric, fee numeric, pay text, by_name text, notes text,
  status text default 'complete',
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.outbound (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  stream_id text references public.streams(id), dest_id text references public.dests(id),
  path text, tonnes numeric, ref text, notes text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.adjust (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  stream_id text references public.streams(id), tonnes numeric, reason text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create table if not exists public.site_log (
  id text primary key, site_id text references public.sites(id), ts timestamptz not null,
  type text, text text, by_name text,
  created_by uuid default auth.uid(), created_at timestamptz default now(), updated_at timestamptz default now());

create index if not exists dockets_site_ts on public.dockets(site_id, ts);
create index if not exists outbound_site_ts on public.outbound(site_id, ts);
create index if not exists adjust_site_ts on public.adjust(site_id, ts);
create index if not exists site_log_site_ts on public.site_log(site_id, ts);

-- Row level security: signed-in staff only
do $$
declare t text;
begin
  foreach t in array array['sites','streams','accounts','staff','dests','dockets','outbound','adjust','site_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format('create policy staff_all on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Starting data: North Geelong and the 17 streams from recycle.net.au
insert into public.sites (id, name, address) values
  ('site-ngl', 'Recycle North Geelong', '116 Furner Avenue, North Geelong VIC 3215')
on conflict (id) do nothing;

insert into public.streams (id, name, grp, path, sort) values
  ('st-steel','Steel & ferrous','Metal','recycle',1),
  ('st-colmet','Coloured metals','Metal','recycle',2),
  ('st-card','Cardboard & paper','Fibre','recycle',3),
  ('st-plastic','Plastics (rigid & film)','Plastics','recycle',4),
  ('st-eps','Polystyrene (EPS)','Plastics','recycle',5),
  ('st-timber','Timber & pallets','Timber','recycle',6),
  ('st-green','Green waste','Organics','recycle',7),
  ('st-comm','Commingled','Mixed','recycle',8),
  ('st-matt','Mattresses','Mattresses','recycle',9),
  ('st-soil','Clean fill & soil','Soil','recycle',10),
  ('st-ewaste','E-waste','E-waste & batteries','recycle',11),
  ('st-batt','Batteries','E-waste & batteries','recycle',12),
  ('st-tyres','Tyres','Tyres, paint & more','recycle',13),
  ('st-paint','Paint','Tyres, paint & more','recycle',14),
  ('st-furn','Furniture & household goods','Reuse','reuse',15),
  ('st-mixed','Mixed load (to sort)','Mixed','sort',16),
  ('st-resid','General / residual','Residual','residual',17)
on conflict (id) do nothing;
