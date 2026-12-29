import { Loading } from "@/components/admin/loading";
import { sql } from "drizzle-orm";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DateFilter } from "@/components/admin/date-filter";
import { ExportButton, type ExportRow } from "@/components/admin/export-button";
import { card } from "@/components/admin/ui";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { requireAdmin } from "@/lib/auth/admin";
import { readRange } from "@/lib/date-range";
import { db } from "@/lib/db";
import { SHOW } from "@/lib/features";
import { orderDate } from "@/lib/orders";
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
      select i.product_name, i.size, o.paid, i.qty, i.price, i.qty * i.price as total, o.id as order_id, o.number, o.customer_name, o.phone,
        o.shipping, o.discount, o.total as order_total, o.payment_method, o.created_at
      from order_items i join orders o on o.id = i.order_id
      where o.status <> 'batal' and ${orderPeriod}
      order by o.created_at desc, i.size`)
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
      sizes: [...sold].filter(([size]) => size).sort(([a], [b]) => a.localeCompare(b)).map(([size, qty]) => `${size}: ${qty}`).join(", "),
      income: sum(rows.filter((row) => row.paid), "total"),
      owed: sum(rows.filter((row) => !row.paid), "total"),
      // Satu baris per pesanan, terbaru di atas; ukuran dalam pesanan yang sama digabung.
      buyers: Object.values(Object.groupBy(rows, (row) => String(row.order_id))).map((lines = []) => ({
        id: String(lines[0].order_id),
        name: String(lines[0].customer_name),
        date: orderDate.format(new Date(String(lines[0].created_at))),
        items: lines.map((line) => `${line.size ? `${line.size} ` : ""}×${line.qty}`).join(", "),
        total: sum(lines, "total"),
        paid: Boolean(lines[0].paid),
      })),
    };
  }).sort((a, b) => a.name.localeCompare(b.name));

  // Satu baris per barang, terlama di atas. Ongkir, potongan, dan total hanya di baris pertama
  // tiap pesanan supaya tidak terhitung dua kali saat dijumlahkan di Excel.
  const seen = new Set<string>();
  const exportRows: ExportRow[] = [
    ["Tanggal", "No. pesanan", "Pembeli", "Telepon", "Produk", "Ukuran", "Jumlah", "Harga", "Subtotal", "Ongkir", "Potongan", "Total pesanan", "Status", "Metode"],
    ...[...items.rows].reverse().map((row) => {
      const first = !seen.has(String(row.order_id));
      seen.add(String(row.order_id));
      return [
        orderDate.format(new Date(String(row.created_at))),
        Number(row.number),
        String(row.customer_name),
        // Diberi tanda hubung supaya Excel membacanya sebagai teks, angka 0 di depan tidak hilang.
        String(row.phone).replace(/(\d{4})(?=\d)/g, "$1-"),
        String(row.product_name),
        String(row.size),
        Number(row.qty),
        Number(row.price),
        Number(row.total),
        first ? Number(row.shipping) : "",
        first ? Number(row.discount) : "",
        first ? Number(row.order_total) : "",
        row.paid ? "Lunas" : "Belum dibayar",
        paymentMethods[row.payment_method as keyof typeof paymentMethods] ?? "",
      ];
    }),
  ];

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Keuangan</h1>
      {/* key: kalender mengikuti rentang di alamat halaman. */}
      <DateFilter key={`${from}-${to}`} from={from} to={to} />
      {/* Mengikuti periode yang dipilih di atas. */}
      {SHOW.financeExport && <ExportButton rows={exportRows} filename={`keuangan-${from ? `${from}_${to}` : "semua"}.csv`} />}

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
              <Collapsible>
                <CollapsibleTrigger className="group mt-2 flex min-h-10 w-full cursor-pointer items-center justify-between rounded-lg bg-neutral-100 px-3 font-medium">
                  Riwayat pembeli ({product.buyers.length})
                  <ChevronDown className="size-4 transition-transform group-data-panel-open:rotate-180" aria-hidden />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ul className="max-h-72 divide-y divide-neutral-100 overflow-y-auto">
                    {product.buyers.map((buyer) => (
                      <li key={buyer.id}>
                        <Link href={`/admin/pesanan/${buyer.id}`} className="flex justify-between gap-3 px-3 py-2.5 hover:bg-neutral-50">
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{buyer.name}</span>
                            <span className="block text-neutral-500">{buyer.date} · {buyer.items}</span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block">{formatPrice(buyer.total)}</span>
                            {!buyer.paid && <span className="block text-amber-700">Belum dibayar</span>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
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
