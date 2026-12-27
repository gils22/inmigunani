import { sql } from "drizzle-orm";
import { Plus } from "lucide-react";
import Link from "next/link";
import { button, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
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
    </>
  );
}
