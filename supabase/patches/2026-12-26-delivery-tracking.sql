-- Mavuno Highlands delivery and customer order tracking additions.
-- Applied to the live Supabase project on 2026-12-26. Safe to re-run.

alter table public.mh_web_orders
  add column if not exists delivery_latitude double precision,
  add column if not exists delivery_longitude double precision,
  add column if not exists road_distance_km numeric(8,2),
  add column if not exists delivery_instructions text;

create table if not exists public.mh_delivery_settings (
  organization_id uuid primary key references public.mh_organizations(id) on delete cascade,
  origin_label text not null default 'Mavuno Highlands dispatch base, Gitaru',
  origin_latitude double precision not null default -1.215241,
  origin_longitude double precision not null default 36.658775,
  free_radius_km numeric(8,2) not null default 6 check (free_radius_km >= 0),
  additional_km_rate numeric(10,2) not null default 30 check (additional_km_rate >= 0),
  updated_at timestamptz not null default now()
);
alter table public.mh_delivery_settings enable row level security;
drop policy if exists mh_delivery_settings_manager_write on public.mh_delivery_settings;
drop policy if exists mh_delivery_settings_manager_insert on public.mh_delivery_settings;
drop policy if exists mh_delivery_settings_manager_update on public.mh_delivery_settings;
drop policy if exists mh_delivery_settings_manager_delete on public.mh_delivery_settings;
drop policy if exists mh_delivery_settings_member_read on public.mh_delivery_settings;
create policy mh_delivery_settings_member_read on public.mh_delivery_settings
  for select to authenticated using (private.mh_is_org_member(organization_id));
create policy mh_delivery_settings_manager_insert on public.mh_delivery_settings
  for insert to authenticated with check (private.mh_is_org_manager(organization_id));
create policy mh_delivery_settings_manager_update on public.mh_delivery_settings
  for update to authenticated using (private.mh_is_org_manager(organization_id))
  with check (private.mh_is_org_manager(organization_id));
create policy mh_delivery_settings_manager_delete on public.mh_delivery_settings
  for delete to authenticated using (private.mh_is_org_manager(organization_id));
grant select,insert,update,delete on public.mh_delivery_settings to authenticated;

insert into public.mh_delivery_settings
  (organization_id,origin_label,origin_latitude,origin_longitude,free_radius_km,additional_km_rate)
select id,'Mavuno Highlands dispatch base, Gitaru',-1.215241,36.658775,6,30
from public.mh_organizations where name='Mavuno Highlands'
on conflict (organization_id) do update set
  origin_label=excluded.origin_label,
  origin_latitude=excluded.origin_latitude,
  origin_longitude=excluded.origin_longitude,
  free_radius_km=excluded.free_radius_km,
  additional_km_rate=excluded.additional_km_rate,
  updated_at=now();

drop policy if exists "Public can view active Mavuno catalogue" on public.mh_products;
revoke select on public.products from anon;
revoke execute on function private.mh_apply_web_order_stock() from public, anon, authenticated;

create index if not exists mh_order_items_order_id_idx on public.mh_order_items(order_id);
create index if not exists mh_order_items_product_id_idx on public.mh_order_items(product_id);
create index if not exists mh_orders_created_by_idx on public.mh_orders(created_by);
create index if not exists mh_pack_items_organization_id_idx on public.mh_pack_items(organization_id);
create index if not exists mh_pack_items_product_id_idx on public.mh_pack_items(product_id);
create index if not exists mh_purchases_created_by_idx on public.mh_purchases(created_by);
create index if not exists mh_purchases_product_id_idx on public.mh_purchases(product_id);
create index if not exists mh_purchases_supplier_id_idx on public.mh_purchases(supplier_id);
create index if not exists mh_web_order_items_pack_id_idx on public.mh_web_order_items(pack_id);
create index if not exists mh_web_order_items_product_id_idx on public.mh_web_order_items(product_id);
create index if not exists mh_web_orders_organization_id_idx on public.mh_web_orders(organization_id);
create index if not exists mh_web_orders_reference_phone_idx on public.mh_web_orders(order_reference,customer_phone);
create index if not exists mh_web_order_items_order_id_idx on public.mh_web_order_items(order_id);
create index if not exists mh_web_order_items_org_id_idx on public.mh_web_order_items(organization_id);
