drop trigger if exists mh_purchase_stock_increment on public.mh_purchases;
drop function if exists public.mh_apply_purchase_to_stock();