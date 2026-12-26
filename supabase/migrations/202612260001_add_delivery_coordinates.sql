-- Mavuno website orders: persist customer map pins independently from address text.
alter table public.mh_web_orders
  add column if not exists delivery_latitude double precision,
  add column if not exists delivery_longitude double precision;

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
end $$;
