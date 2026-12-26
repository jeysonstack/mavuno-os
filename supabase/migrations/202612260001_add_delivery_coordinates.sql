-- Mavuno website orders: persist customer map pins independently from address text.
alter table public.mh_web_orders
  add column if not exists delivery_latitude double precision,
  add column if not exists delivery_longitude double precision,
  add column if not exists delivery_distance_km numeric(10,2);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.mh_web_orders'::regclass
      and conname = 'mh_web_orders_delivery_latitude_range'
  ) then
    alter table public.mh_web_orders
      add constraint mh_web_orders_delivery_latitude_range
      check (delivery_latitude is null or delivery_latitude between -90 and 90);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.mh_web_orders'::regclass
      and conname = 'mh_web_orders_delivery_longitude_range'
  ) then
    alter table public.mh_web_orders
      add constraint mh_web_orders_delivery_longitude_range
      check (delivery_longitude is null or delivery_longitude between -180 and 180);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.mh_web_orders'::regclass
      and conname = 'mh_web_orders_delivery_distance_nonnegative'
  ) then
    alter table public.mh_web_orders
      add constraint mh_web_orders_delivery_distance_nonnegative
      check (delivery_distance_km is null or delivery_distance_km >= 0);
  end if;
end $$;

-- Cover foreign-key lookups identified by the Supabase performance advisor.
create index if not exists idx_mh_order_items_order_id on public.mh_order_items(order_id);
create index if not exists idx_mh_order_items_product_id on public.mh_order_items(product_id);
create index if not exists idx_mh_orders_created_by on public.mh_orders(created_by);
create index if not exists idx_mh_pack_items_organization_id on public.mh_pack_items(organization_id);
create index if not exists idx_mh_pack_items_product_id on public.mh_pack_items(product_id);
create index if not exists idx_mh_purchases_created_by on public.mh_purchases(created_by);
create index if not exists idx_mh_purchases_product_id on public.mh_purchases(product_id);
create index if not exists idx_mh_purchases_supplier_id on public.mh_purchases(supplier_id);
create index if not exists idx_mh_web_order_items_order_id on public.mh_web_order_items(order_id);
create index if not exists idx_mh_web_order_items_organization_id on public.mh_web_order_items(organization_id);
create index if not exists idx_mh_web_order_items_pack_id on public.mh_web_order_items(pack_id);
create index if not exists idx_mh_web_order_items_product_id on public.mh_web_order_items(product_id);
create index if not exists idx_mh_web_orders_organization_id on public.mh_web_orders(organization_id);

-- Keep public catalogue access for anonymous customers, while authenticated staff
-- access products through the organization-membership policy only.
drop policy if exists "mh_products_public_catalogue" on public.mh_products;
drop policy if exists "Public can view active Mavuno catalogue" on public.mh_products;
create policy "mh_products_public_catalogue"
  on public.mh_products for select to anon
  using (is_active = true);
