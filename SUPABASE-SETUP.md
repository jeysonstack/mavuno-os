# Secure backend setup (Supabase)

The dashboard's current records are browser-local. The secure backend is being prepared separately; do not use the local-only dashboard for confidential/live records yet.

## 1. Create the Supabase project
1. Visit https://supabase.com/dashboard and create a project.
2. Choose a strong database password and keep it private.
3. In Project Settings → API, copy the Project URL and the public anon/publishable key.

## 2. Create the database
1. Open SQL Editor in your Supabase project.
2. Open this repository's `supabase/schema.sql`.
3. Paste the complete SQL into the editor and run it.
4. Confirm the tables appear in Table Editor.

The schema creates organizations, staff memberships, products, suppliers, purchases, orders and order items. Row Level Security is enabled. Users can only read data for organizations where they are members; manager/owner roles control edits and staff membership changes.

## 3. Configure the website
Create `supabase-config.js` from `supabase-config.example.js` and enter the Project URL and public anon/publishable key. This browser key is not a secret; the database's RLS policies are the security boundary. Never put a service_role/secret key in GitHub or browser code.

## 4. Before staff use
Authentication provider settings, email confirmation, owner onboarding and invitation workflow must be configured and tested. The dashboard UI still needs to be connected to these tables before it can be considered a live shared system. Do not migrate operational data or invite staff until that integration and security testing is complete.

## Data protection
Use a unique strong password, enable email confirmation, restrict who can invite staff, and configure backups. Do not commit real credentials to the repository.
