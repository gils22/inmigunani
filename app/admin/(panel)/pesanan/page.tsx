import { Loading } from "@/components/admin/loading";
import { and, desc, sql } from "drizzle-orm";
import { Eye, Plus, Shirt } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DateFilter } from "@/components/admin/date-filter";
import { Pager } from "@/components/admin/pager";
import { button, card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { readRange } from "@/lib/date-range";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { itemsOf, orderDate } from "@/lib/orders";

const PER_PAGE = 10;

export default function OrdersPage({ searchParams }: PageProps<"/admin/pesanan">) {
  return (
    <Suspense fallback={<Loading />}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin/pesanan">, "searchParams">) {
  await requireAdmin();
  const query = await searchParams;
  const { from, to } = readRange(query.dari, query.sampai);
  const period = and(from ? sql`(${orders.createdAt} at time zone 'Asia/Jakarta')::date between ${from}::date and ${to}::date` : undefined);
  const count = await db.$count(orders, period);
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.hal)) || 1));
  const list = await db.select().from(orders).where(period).orderBy(desc(orders.number)).limit(PER_PAGE).offset((page - 1) * PER_PAGE);
  const items = list.length ? await itemsOf(list.map((order) => order.id)) : [];
  const href = (next: number) => {
    const params = new URLSearchParams(from ? { dari: from, sampai: to } : {});
    if (next > 1) params.set("hal", String(next));
    return `/admin/pesanan${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Pesanan</h1>
        <Link href="/admin/pesanan/baru" aria-label="Tambah pesanan" className={`${button} gap-1.5`}>
          <Plus className="size-4" aria-hidden /> Pesanan
        </Link>
      </div>
      <div className="mt-4">
        <DateFilter key={`${from}-${to}`} from={from} to={to} path="/admin/pesanan" />
      </div>
      <p className="mt-3 text-sm text-neutral-500">{count} pesanan</p>
      {count === 0 && <p className={`${card} mt-3 text-sm text-neutral-500`}>{from ? "Tidak ada pesanan pada tanggal ini." : "Belum ada pesanan. Setelah barang dikirim, ketuk + Pesanan lalu tempel chat dari pemesan."}</p>}
      <ul className="mt-3 space-y-3">
        {list.map((order) => {
          const own = items.filter((item) => item.orderId === order.id);
          const photo = own.find((item) => item.photo)?.photo;
          const cancelled = order.status === "batal";
          return (
            <li key={order.id} className={`${card} flex items-center gap-3`}>
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#f4f4f4]">
                {photo ? <Image src={photo} alt="" fill sizes="64px" className="object-contain p-1" /> : <Shirt className="size-5 text-neutral-400" aria-hidden />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">
                  {own[0]?.name ?? "Tanpa barang"}
                  {own.length > 1 && <span className="font-normal text-neutral-500"> +{own.length - 1}</span>}
                </h2>
                <p className="truncate text-sm">{order.customerName}</p>
                <p className="text-xs text-neutral-500">
                  {orderDate.format(order.createdAt)}
                  {cancelled ? <span className="font-semibold text-red-600"> · Dibatalkan</span> : !order.paid && <span className="font-semibold text-amber-700"> · Belum bayar</span>}
                </p>
              </div>
              <Link href={`/admin/pesanan/${order.id}`} aria-label={`Detail pesanan ${order.number}`} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 hover:bg-neutral-100">
                <Eye className="size-5" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
      <Pager page={page} pages={pages} href={href} />
    </>
  );
}
