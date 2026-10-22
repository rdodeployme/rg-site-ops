-- RG Site Ops — v5: fixes from the gap analysis
-- 1. Weight estimates for loads that aren't weighed
alter table public.streams add column if not exists kg_per_m3 numeric;
alter table public.streams add column if not exists kg_per_item numeric;
alter table public.dockets add column if not exists weight_method text;
alter table public.dockets add column if not exists est_kg numeric;
-- Group's own figure: 10,000 mattresses ≈ 800 t, so about 80 kg each
update public.streams set kg_per_item = 80 where id = 'st-matt' and kg_per_item is null;

-- 2. EPA notification point separate from the storage cap (A13c: notify above 4,500 m³, cap 5,000 m³)
alter table public.sites add column if not exists storage_notify_m3 numeric;
update public.sites set storage_notify_m3 = 4500 where id = 'site-ngl' and storage_notify_m3 is null;

-- 3. Docket numbers can never repeat: a duplicate on the same site gets a suffix
create or replace function public.dockets_unique_no() returns trigger language plpgsql as $$
begin
  if new.no is not null and exists (select 1 from public.dockets d where d.site_id = new.site_id and d.no = new.no and d.id <> new.id) then
    new.no := new.no || '-' || right(new.id, 3);
  end if;
  return new;
end $$;
drop trigger if exists dockets_unique_no on public.dockets;
create trigger dockets_unique_no before insert on public.dockets for each row execute function public.dockets_unique_no();

-- 4. Change log: every edit and deletion is kept, with who did it and the previous values
create table if not exists public.audit_log (
  id bigserial primary key, ts timestamptz not null default now(), table_name text not null, op text not null,
  row_id text, old jsonb, new jsonb, actor uuid default auth.uid(), actor_email text default (auth.jwt() ->> 'email'));
create index if not exists audit_log_ts on public.audit_log (ts desc);
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
drop policy if exists staff_read on public.audit_log;
create policy staff_read on public.audit_log for select to authenticated using (public.is_site_staff());

create or replace function public.audit_row() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (table_name, op, row_id, old, new)
  values (tg_table_name, tg_op, coalesce(old.id, new.id)::text, to_jsonb(old), case when tg_op = 'DELETE' then null else to_jsonb(new) end);
  return null;
end $$;
revoke all on function public.audit_row() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['staff_access','settings','sites','streams','accounts','staff','dests','assets','dockets','outbound','adjust',
                           'site_log','fuel','maintenance','costs','labour','nonconform','incidents','checks','meters','takings'] loop
    execute format('drop trigger if exists audit_row on public.%I', t);
    execute format('create trigger audit_row after update or delete on public.%I for each row execute function public.audit_row()', t);
  end loop;
end $$;
