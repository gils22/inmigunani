import { Loading } from "@/components/admin/loading";
import { sql } from "drizzle-orm";
import { Suspense } from "react";
import { DateFilter } from "@/components/admin/date-filter";
import { card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { readRange } from "@/lib/date-range";
import { db } from "@/lib/db";
import { paymentMethods } from "@/lib/payment";
import { formatPrice } from "@/lib/products";

export default function FinancePage({ searchParams }: PageProps<"/admin/keuangan">) {
  return (
    <Suspense fallback={<Loading />}>
      <Finance searchParams={searchParams} />
    </Suspense>
  );
}

async function Finance({ searchParams }: Pick<PageProps<"/admin/keuangan">, "searchParams">) {
  await requireAdmin();
  const { dari, sampai } = await searchParams;
  const { from, to } = readRange(dari, sampai);
  const orderPeriod = from ? sql`(o.created_at at time zone 'Asia/Jakarta')::date between ${from}::date and ${to}::date` : sql`true`;

  const [sales, items] = await Promise.all([
    db.execute(sql`
      select o.paid, o.payment_method, count(*) as orders, sum(o.total) as total, sum(o.shipping) as shipping, sum(o.discount) as discount
      from orders o where o.status <> 'batal' and ${orderPeriod} group by o.paid, o.payment_method`),
    db.execute(sql`
      select i.product_name, i.size, o.paid, sum(i.qty) as qty, sum(i.qty * i.price) as total
      from order_items i join orders o on o.id = i.order_id
      where o.status <> 'batal' and ${orderPeriod}
      group by i.product_name, i.size, o.paid order by i.product_name, i.size`)
  ]);
  const sum = (rows: Record<string, unknown>[], key: string) => rows.reduce((total, row) => total + Number(row[key]), 0);
  const paid = sales.rows.filter((row) => row.paid);
  const income = sum(paid, "total");
  const byProduct = Object.entries(Object.groupBy(items.rows, (row) => String(row.product_name))).map(([name, rows = []]) => {
    const sold = new Map<string, number>();
    for (const row of rows) sold.set(String(row.size), (sold.get(String(row.size)) ?? 0) + Number(row.qty));
    return {
      name,
      qty: sum(rows, "qty"),
      sizes: [...sold].filter(([size]) => size).map(([size, qty]) => `${size}: ${qty}`).join(", "),
      income: sum(rows.filter((row) => row.paid), "total"),
      owed: sum(rows.filter((row) => !row.paid), "total"),
    };
  });

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Keuangan</h1>
      {/* key: kalender mengikuti rentang di alamat halaman. */}
      <DateFilter key={`${from}-${to}`} from={from} to={to} />

      <section className={card}>
        <p className="text-sm text-neutral-500">Total uang masuk</p>
        <p className="mt-1 text-3xl font-semibold">{formatPrice(income)}</p>
        <dl className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3 text-sm">
          <div className="flex justify-between"><dt>Penjualan barang</dt><dd>{formatPrice(income - sum(paid, "shipping") + sum(paid, "discount"))}</dd></div>
          <div className="flex justify-between"><dt>Ongkir</dt><dd>{formatPrice(sum(paid, "shipping"))}</dd></div>
          {sum(paid, "discount") > 0 && <div className="flex justify-between"><dt>Potongan</dt><dd>- {formatPrice(sum(paid, "discount"))}</dd></div>}
          <div className="flex justify-between text-amber-700"><dt>Belum dibayar pembeli</dt><dd>{formatPrice(sum(sales.rows.filter((row) => !row.paid), "total"))}</dd></div>
        </dl>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Per produk</h2>
        {byProduct.length === 0 && <p className="mt-2 text-sm text-neutral-500">Belum ada penjualan.</p>}
        <ul className="divide-y divide-neutral-100 text-sm">
          {byProduct.map((product) => (
            <li key={product.name} className="py-3">
              <div className="flex justify-between gap-3 font-medium">
                <span>{product.name}</span>
                <span className="shrink-0">{formatPrice(product.income)}</span>
              </div>
              <p className="mt-0.5 text-neutral-500">Terjual {product.qty} pcs{product.sizes && ` (${product.sizes})`}</p>
              {product.owed > 0 && <p className="text-amber-700">Belum dibayar {formatPrice(product.owed)}</p>}
            </li>
          ))}
        </ul>
        {byProduct.length > 0 && <p className="border-t border-neutral-100 pt-3 text-xs text-neutral-500">Nilai per produk belum termasuk ongkir dan potongan.</p>}
      </section>

      {paid.length > 0 && (
        <section className={card}>
          <h2 className="font-semibold">Per metode bayar</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {paid.map((row) => (
              <li key={String(row.payment_method)} className="flex justify-between">
                <span>{paymentMethods[row.payment_method as keyof typeof paymentMethods] ?? "Belum dipilih"} · {String(row.orders)} pesanan</span>
                <span>{formatPrice(Number(row.total))}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
