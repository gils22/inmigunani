-- Pesanan dimasukkan admin dari chat WhatsApp; stok langsung berkurang.
-- items: [{"variant": "<uuid>", "qty": 1}]
create function public.add_order(customer_name text, phone text, address text, items jsonb, shipping integer, discount integer)
returns bigint
language plpgsql security definer set search_path = public
as $$
declare
  new_id uuid;
  new_number bigint;
  item jsonb;
  picked record;
  amount integer;
  sum_total integer := 0;
begin
  if length(trim(customer_name)) not between 1 and 100
     or length(phone) > 30 or length(address) > 500
     or shipping < 0 or discount < 0
     or jsonb_typeof(items) is distinct from 'array'
     or jsonb_array_length(items) not between 1 and 50 then
    raise exception 'DATA_TIDAK_VALID';
  end if;

  insert into public.orders (customer_name, phone, address, shipping, discount, total, status, stock_taken)
  values (trim(add_order.customer_name), trim(add_order.phone), trim(add_order.address),
          add_order.shipping, add_order.discount, 0, 'diproses', true)
  returning id, number into new_id, new_number;

  for item in select * from jsonb_array_elements(items) loop
    amount := (item ->> 'qty')::integer;
    if amount is null or amount not between 1 and 20 then
      raise exception 'DATA_TIDAK_VALID';
    end if;

    update public.variants v set stock = v.stock - amount
    from public.products p
    where v.id = (item ->> 'variant')::uuid and p.id = v.product_id and v.stock >= amount
    returning v.id, v.size, p.name_id, p.price into picked;
    if not found then
      raise exception 'STOK_KURANG';
    end if;

    insert into public.order_items (order_id, variant_id, product_name, size, price, qty)
    values (new_id, picked.id, picked.name_id, picked.size, picked.price, amount);
    sum_total := sum_total + picked.price * amount;
  end loop;

  if sum_total + add_order.shipping - add_order.discount < 0 then
    raise exception 'DATA_TIDAK_VALID';
  end if;
  update public.orders set total = sum_total + add_order.shipping - add_order.discount where id = new_id;
  return new_number;
end $$;
--> statement-breakpoint
drop function public.create_order(text, text, text, jsonb);
