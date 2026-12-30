# Mavuno Highlands — Supabase setup and security

The live Mavuno Highlands project is already connected to Supabase. The operations dashboard uses the `mh_*` tables and Supabase Auth. The older `schema.sql` prototype has been marked as legacy; **do not run it against the live project**. The applied delivery/order database patch is recorded in `supabase/patches/2026-12-26-delivery-tracking.sql`, and the deployed Edge Function sources are versioned under `supabase/functions/`.

## Current live configuration
- Supabase project: `earsrcqdgvrmhuakemfb`
- Customer website configuration uses the public publishable key in `supabase-config.js`.
- The service-role key is used only inside Supabase Edge Functions and must never be committed to GitHub or sent to a browser.
- Row Level Security is enabled on the public application tables. Organization membership policies protect staff data; active product and pack catalogue rows are public.
- Public order creation and order tracking run through the `mavuno-create-order` and `mavuno-track-order` Edge Functions.

## Delivery data
The live database stores customer latitude/longitude and delivery instructions on website orders. The `mh_delivery_settings` table stores the dispatch origin and fee rules. The Mavuno dispatch origin is QMM5+WG2, Gitaru (-1.215241, 36.658775), with 6 km free and KSh 30 per additional started road kilometre.

Road distance is currently verified manually in Maps and entered by a manager in the dashboard. Automatic routing requires a routing provider and an API credential; do not substitute straight-line distance for road distance.

## Required owner actions before wider launch
1. In Supabase Authentication → Sign In / Providers → Email, confirm email confirmation is enabled and set a strong minimum password length. Leaked-password protection is available on Supabase Pro and above; if the project is on Free, the warning cannot be cleared with a code change.
2. Configure database backups and confirm recovery access.
3. Review who can create accounts and who can invite staff.
4. Test sign-in, owner onboarding, staff role restrictions and account recovery.
5. Confirm the website's GitHub Pages publishing setting and test the live URL from a phone.

## Security rules
- Never expose a service-role/secret key in frontend code.
- Keep Row Level Security enabled on all exposed application tables.
- Use unique passwords and enable MFA on GitHub and Supabase owner accounts where available.
- Only mark an M-Pesa payment as paid after checking the actual business transaction. Pay-after-delivery remains available.
