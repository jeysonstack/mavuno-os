-- Mavuno Highlands OS: Supabase schema
-- Run this file in Supabase SQL Editor. Never put the service_role key in browser code.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('owner','manager','staff')),
  created_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  unit text not null,
  quantity numeric(14,3) not null default 0 check (quantity >= 0),
  selling_price numeric(14,2) not null default 0 check (selling_price >= 0),
  reorder_level numeric(14,3) not null default 0 check (reorder_level >= 0),
  created_at timestamptz not null default now()
);
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  contact_person text,
  phone text,
  location text,
  created_at timestamptz not null default now()
);
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  product_id uuid not null references public.products(id),
  supplier_id uuid references public.suppliers(id),
  quantity numeric(14,3) not null check (quantity > 0),
  total_cost numeric(14,2) not null check (total_cost >= 0),
  purchase_date date not null default current_date,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_name text not null,
  customer_phone text,
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Ready','Delivered','Cancelled')),
  order_date date not null default current_date,
  created_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity numeric(14,3) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);

create or replace function public.is_org_member(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.memberships m where m.organization_id = org_id and m.user_id = auth.uid()) $$;

create or replace function public.is_org_manager(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.memberships m where m.organization_id = org_id and m.user_id = auth.uid() and m.role in ('owner','manager')) $$;

create or replace function public.create_organization(org_name text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if length(trim(org_name)) < 2 then raise exception 'Enter an organization name'; end if;
  insert into public.organizations(name) values (trim(org_name)) returning id into new_id;
  insert into public.memberships(organization_id,user_id,role) values (new_id,auth.uid(),'owner');
  return new_id;
end; $$;

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "members can view their organizations" on public.organizations for select using (public.is_org_member(id));
create policy "owners can update organizations" on public.organizations for update using (exists(select 1 from public.memberships m where m.organization_id=id and m.user_id=auth.uid() and m.role='owner')) with check (exists(select 1 from public.memberships m where m.organization_id=id and m.user_id=auth.uid() and m.role='owner'));
create policy "members can view memberships" on public.memberships for select using (public.is_org_member(organization_id));
create policy "managers can add memberships" on public.memberships for insert with check (public.is_org_manager(organization_id));
create policy "managers can remove memberships" on public.memberships for delete using (public.is_org_manager(organization_id));
create policy "users can view own profile" on public.profiles for select using (id=auth.uid());
create policy "users can create own profile" on public.profiles for insert with check (id=auth.uid());
create policy "users can update own profile" on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());

do $$
declare t text;
begin
  foreach t in array array['products','suppliers','purchases','orders','order_items'] loop
    execute format('create policy "members read %1$s" on public.%1$I for select using (public.is_org_member(organization_id))',t);
    execute format('create policy "members add %1$s" on public.%1$I for insert with check (public.is_org_member(organization_id))',t);
    execute format('create policy "managers update %1$s" on public.%1$I for update using (public.is_org_manager(organization_id)) with check (public.is_org_manager(organization_id))',t);
    execute format('create policy "managers delete %1$s" on public.%1$I for delete using (public.is_org_manager(organization_id))',t);
  end loop;
end $$;

grant usage on schema public to authenticated;
grant select,insert,update,delete on public.organizations,public.memberships,public.profiles,public.products,public.suppliers,public.purchases,public.orders,public.order_items to authenticated;
grant execute on function public.create_organization(text) to authenticated;
