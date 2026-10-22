-- 22 Oct 2026: approved email changed to Ryan, and values filled in from public EPA sources.
-- Any of these can be changed in the portal under Setup.

-- Approved staff: ryan@junk.com.au (replaces andy@junk.com.au)
update public.staff_access set email = 'ryan@junk.com.au', added_by = 'setup' where id = 'acc-andy';

-- Storage limit 5,000 m³: the cap for an A13c registration (EPA must be notified above 4,500 m³).
-- Assumes R000312600 is an A13c — it is a registration ("R" number) for waste received from other sites.
update public.sites set storage_limit_m3 = 5000 where id = 'site-ngl';

-- Landfill levy $177.19/t: 2026–27 metropolitan and provincial-cities rate for municipal and industrial waste.
insert into public.settings (id, value) values ('levy', '177.19')
  on conflict (id) do update set value = excluded.value, updated_at = now();

-- Reportable priority waste streams: lead-acid batteries (D220), waste paint (F100/F120), waste tyres (T141, tracking).
update public.streams set rpw = true where id in ('st-batt', 'st-paint', 'st-tyres');
