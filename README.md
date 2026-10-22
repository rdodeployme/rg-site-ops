# RG Site Ops

Recycle Group's site-operations portal for the transfer station: gate dockets and weighbridge, stockpiles, outbound loads, fuel, plant and fleet, costs and labour, financials, the diversion report and the site log.

- **Page:** `index.html`, a single static page published by GitHub Pages from `main`.
- **Data:** the Supabase project **rg-site-ops** (Recycle Group organisation). The page uses the project's publishable key, which is safe in a browser. Every table has row-level security, and only signed-in staff whose email is on the approved list (`staff_access`) can read or write.
- **Logins:** created in Supabase → Authentication → Users → Add user. The email must also be added under Setup → Who can sign in.
- **Database setup:** `database/` holds the SQL that has already been run, in order. It's kept for the record; don't re-run it.

Amounts in Fuel, Costs and Financials are ex GST. Gate fees are entered as charged (GST-inclusive) and converted in Financials.
