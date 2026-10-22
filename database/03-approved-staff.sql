-- RG Site Ops — v3: approved staff list
-- A login on its own no longer opens the data. The signed-in email must also be on this list.
-- So even if someone signs themselves up, they see nothing.

create table if not exists public.staff_access (
  id text primary key, email text not null, added_by text,
  created_at timestamptz default now(), updated_at timestamptz default now());
create unique index if not exists staff_access_email on public.staff_access (lower(email));

insert into public.staff_access (id, email, added_by)
values ('acc-andy', 'ryan@junk.com.au', 'setup')  -- id kept from first setup; email changed to Ryan on 22 Oct 2026
on conflict (id) do nothing;

create or replace function public.is_site_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_access
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_site_staff() from public, anon;
grant execute on function public.is_site_staff() to authenticated;

-- Replace the "any signed-in user" rule with "signed-in AND on the approved list", on every table
do $$
declare t text;
begin
  foreach t in array array['sites','streams','accounts','staff','dests','assets','dockets','outbound','adjust',
                           'site_log','fuel','maintenance','costs','labour','staff_access'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format('create policy staff_all on public.%I for all to authenticated using (public.is_site_staff()) with check (public.is_site_staff())', t);
  end loop;
end $$;
