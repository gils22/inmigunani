-- Pembeli membuat pesanan lewat fungsi ini. Harga diambil dari database, bukan dari browser.
-- items: [{"slug": "kaos-putih", "size": "M", "qty": 1}]
create function public.create_order(customer_name text, phone text, address text, items jsonb)
returns bigint
language plpgsql security definer set search_path = public
as $$
declare
  new_id uuid;
  new_number bigint;
  item jsonb;
  picked record;
  sum_total integer := 0;
begin
  if length(trim(customer_name)) not between 1 and 100
     or phone !~ '^[0-9+\- ]{8,18}$'
     or length(trim(address)) not between 10 and 500
     or jsonb_typeof(items) is distinct from 'array'
     or jsonb_array_length(items) not between 1 and 20 then
    raise exception 'DATA_TIDAK_VALID';
  end if;

  insert into public.orders (customer_name, phone, address, total)
  values (trim(create_order.customer_name), create_order.phone, trim(create_order.address), 0)
  returning id, number into new_id, new_number;

  for item in select * from jsonb_array_elements(items) loop
    select v.id, v.size, v.stock, p.name_id, p.price into picked
    from public.variants v join public.products p on p.id = v.product_id
    where p.slug = item ->> 'slug' and p.is_visible and v.size = coalesce(item ->> 'size', '');

    if picked.id is null then
      raise exception 'PRODUK_TIDAK_ADA';
    end if;
    if picked.stock < (item ->> 'qty')::integer then
      raise exception 'STOK_KURANG';
    end if;

    insert into public.order_items (order_id, variant_id, product_name, size, price, qty)
    values (new_id, picked.id, picked.name_id, picked.size, picked.price, (item ->> 'qty')::integer);
    sum_total := sum_total + picked.price * (item ->> 'qty')::integer;
  end loop;

  update public.orders set total = sum_total where id = new_id;
  return new_number;
end $$;
--> statement-breakpoint

-- Status diubah lewat dashboard admin (hak akses dicek di server). Stok berkurang saat pesanan diproses,
-- dan dikembalikan kalau pesanan dibatalkan atau dikembalikan ke "baru".
create function public.set_order_status(order_id uuid, new_status public.order_status)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  current_order public.orders;
  item public.order_items;
  take boolean := new_status in ('diproses', 'dikirim', 'selesai');
begin
  select * into current_order from public.orders o where o.id = set_order_status.order_id for update;
  if current_order.id is null then
    raise exception 'PESANAN_TIDAK_ADA';
  end if;

  if take <> current_order.stock_taken then
    for item in select * from public.order_items i where i.order_id = current_order.id order by i.variant_id loop
      if take then
        update public.variants set stock = stock - item.qty where id = item.variant_id and stock >= item.qty;
        if not found then
          raise exception 'STOK_KURANG';
        end if;
      else
        update public.variants set stock = stock + item.qty where id = item.variant_id;
      end if;
    end loop;
  end if;

  update public.orders set status = new_status, stock_taken = take where id = current_order.id;
end $$;
--> statement-breakpoint
-- Data awal -----------------------------------------------------------------
-- Stok awal 0: isi jumlah sebenarnya lewat dashboard.

insert into public.categories (id, name_id, name_en) values ('kaos', 'Kaos', 'T-shirts');

--> statement-breakpoint
insert into public.store_settings (whatsapp, address, instagram) values
  ('6285337232188', 'Purwokinanti PA 1 301, Pakualaman, Kota Yogyakarta', 'https://www.instagram.com/in.migunani/');

--> statement-breakpoint
with seed (slug, name_id, name_en, folder, prefix) as (
  values
    ('kaos-putih', 'Kaos in.migunani Putih', 'in.migunani White Tee', '02-putih', 'putih'),
    ('kaos-hitam', 'Kaos in.migunani Hitam', 'in.migunani Black Tee', '01-hitam', 'hitam')
), added as (
  insert into public.products (slug, category_id, name_id, name_en, price, facts)
  select slug, 'kaos', name_id, name_en, 185000,
    '[{"id":"Cotton Japan Aloe","en":"Cotton Japan Aloe"},{"id":"Cetak plastisol","en":"Plastisol print"},{"id":"Potongan oversized","en":"Oversized fit"}]'
  from seed
  returning id, slug
), images as (
  insert into public.product_images (product_id, url, label_id, label_en, position)
  select added.id,
    '/products/' || seed.folder || '/' || case when v.view = 'detail' then 'detail-contoh' else seed.prefix || '-' || v.view end || '.png',
    v.label_id, v.label_en, v.position
  from added join seed using (slug)
  cross join (values ('depan', 'Tampak depan', 'Front view', 0), ('belakang', 'Tampak belakang', 'Back view', 1),
                     ('samping', 'Tampak samping', 'Side view', 2), ('detail', 'Detail', 'Detail', 3))
    as v (view, label_id, label_en, position)
)
insert into public.variants (product_id, size, position)
select added.id, s.size, s.position
from added cross join (values ('S', 0), ('M', 1), ('L', 2), ('XL', 3), ('XXL', 4)) as s (size, position);
