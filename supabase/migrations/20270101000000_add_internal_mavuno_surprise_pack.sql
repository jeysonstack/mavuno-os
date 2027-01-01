insert into public.mh_packs (organization_id, name, slug, description, price, wholesale_price, wholesale_min_quantity, is_active, sort_order)
select o.id, 'Mavuno Surprise Pack', 'mavuno-surprise-pack', 'Internal fulfilment record for complimentary Surprise Packs. Mavuno selects contents at fulfilment.', null, null, 1, false, 999
from public.mh_organizations o
where o.name = 'Mavuno Highlands'
  and not exists (select 1 from public.mh_packs p where p.organization_id = o.id and p.slug = 'mavuno-surprise-pack');