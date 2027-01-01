import { asc, desc, eq, sql } from "drizzle-orm";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { button, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { productImages, products, variants } from "@/lib/db/schema";
import { formatPrice } from "@/lib/products";

export default async function HomePage() {
  await requireAdmin();
  const summary = await db.execute(sql`
      select
        count(*) filter (where (created_at at time zone 'Asia/Jakarta')::date = (now() at time zone 'Asia/Jakarta')::date and status <> 'batal') as today,
        count(*) filter (where not paid and status <> 'batal') as unpaid,
        (select coalesce(sum(i.qty), 0) from order_items i join orders o on o.id = i.order_id where o.status <> 'batal'
          and date_trunc('month', o.created_at at time zone 'Asia/Jakarta') = date_trunc('month', now() at time zone 'Asia/Jakarta')) as sold,
        coalesce(sum(total) filter (where paid and status <> 'batal'
          and date_trunc('month', created_at at time zone 'Asia/Jakarta') = date_trunc('month', now() at time zone 'Asia/Jakarta')), 0) as month_income
      from orders`);
  const totals = summary.rows[0];
  const stockRows = await db
    .select({ id: products.id, name: products.nameId, isVisible: products.isVisible, size: variants.size, stock: variants.stock })
    .from(variants)
    .innerJoin(products, eq(variants.productId, products.id))
    .orderBy(asc(products.nameId), asc(products.id), asc(variants.position));
  const stockList = [...Map.groupBy(stockRows, (row) => row.id).values()];
  // Urutan menurun: yang tersisa di Map adalah foto posisi pertama.
  const photoRows = await db.select({ id: productImages.productId, url: productImages.url }).from(productImages).orderBy(desc(productImages.position));
  const photos = new Map(photoRows.map((row) => [row.id, row.url]));
  const stats = [
    { label: "Pesanan hari ini", value: String(totals.today), href: "/admin/pesanan" },
    { label: "Terjual bulan ini", value: `${totals.sold} pcs`, href: "/admin/keuangan" },
    { label: "Belum dibayar", value: String(totals.unpaid), href: "/admin/pesanan" },
    { label: "Pemasukan bulan ini", value: formatPrice(Number(totals.month_income)), href: "/admin/keuangan" },
  ];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Beranda</h1>
        <Link href="/admin/pesanan/baru" aria-label="Tambah pesanan" className={`${button} gap-1.5`}>
          <Plus className="size-4" aria-hidden /> Pesanan
        </Link>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className={`${card} block h-full`}>
              <p className="text-sm text-neutral-500">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold">{stat.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-6">
        <h2 className="font-semibold">Stok saat ini</h2>
        {stockList.length === 0 && <p className="mt-2 text-sm text-neutral-500">Belum ada produk.</p>}
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {stockList.map((rows) => (
            <li key={rows[0].id}>
              <Link href={`/admin/produk/${rows[0].id}`} className={`${card} flex h-full gap-3`}>
                <div className="relative size-16 shrink-0 overflow-hidden rounded-[12px] border border-neutral-100 bg-white">
                  {photos.has(rows[0].id) && <Image src={photos.get(rows[0].id)!} alt="" fill sizes="64px" className="object-contain p-1" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 font-medium">
                      {rows[0].name}
                      {!rows[0].isVisible && <span className="text-sm font-normal text-neutral-500"> (disembunyikan)</span>}
                    </span>
                    <span className="shrink-0 text-sm text-neutral-500">{rows.reduce((sum, row) => sum + row.stock, 0)} pcs</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {rows.map((row) => (
                      <span key={row.size} className={`rounded-full border px-2.5 py-1 text-sm ${row.stock ? "border-neutral-200" : "border-red-200 bg-red-50 text-red-600"}`}>
                        {row.size || "Stok"} <b>{row.stock}</b>
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
