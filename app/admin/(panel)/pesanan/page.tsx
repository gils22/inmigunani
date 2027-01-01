import { Loading } from "@/components/admin/loading";
import { and, desc, ilike, sql } from "drizzle-orm";
import { ChevronDown, Eye, Plus, Shirt } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DateFilter } from "@/components/admin/date-filter";
import { OrderSearch } from "@/components/admin/order-search";
import { Pager } from "@/components/admin/pager";
import { button, card } from "@/components/admin/ui";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { requireAdmin } from "@/lib/auth/admin";
import { readRange } from "@/lib/date-range";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { itemsOf, orderDate } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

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
  const search = typeof query.cari === "string" ? query.cari.trim().slice(0, 60) : "";
  const period = and(
    from ? sql`(${orders.createdAt} at time zone 'Asia/Jakarta')::date between ${from}::date and ${to}::date` : undefined,
    // % dan _ di-escape supaya dicari apa adanya, bukan sebagai pola.
    search ? ilike(orders.customerName, `%${search.replace(/[\\%_]/g, "\\$&")}%`) : undefined,
  );
  // Tanggal dan pencarian saling dipertahankan.
  const filters: Record<string, string> = { ...(from && { dari: from, sampai: to }), ...(search && { cari: search }) };
  const count = await db.$count(orders, period);
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.hal)) || 1));
  const list = await db.select().from(orders).where(period).orderBy(desc(orders.number)).limit(PER_PAGE).offset((page - 1) * PER_PAGE);
  const items = list.length ? await itemsOf(list.map((order) => order.id)) : [];
  const href = (next: number) => {
    const params = new URLSearchParams(filters);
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
      {/* HP: cari di atas tanggal. Desktop: satu baris, tanggal di kiri dan cari di ujung kanan. */}
      <div className="mt-4 flex flex-col gap-2 lg:flex-row-reverse lg:justify-between">
        <OrderSearch search={search} from={from} to={to} />
        <DateFilter key={`${from}-${to}`} from={from} to={to} path="/admin/pesanan" search={search} />
      </div>
      <p className="mt-3 text-sm text-neutral-500">
        {count} pesanan
        {search && <> untuk &quot;{search}&quot;</>}
      </p>
      {count === 0 && <p className={`${card} mt-3 text-sm text-neutral-500`}>{search ? "Tidak ada pembeli dengan nama itu." : from ? "Tidak ada pesanan pada tanggal ini." : "Belum ada pesanan. Setelah barang dikirim, ketuk + Pesanan lalu tempel chat dari pemesan."}</p>}
      <ul className="mt-3 space-y-3">
        {list.map((order) => {
          const own = items.filter((item) => item.orderId === order.id);
          const photo = own.find((item) => item.photo)?.photo;
          const cancelled = order.status === "batal";
          return (
            <Collapsible key={order.id} render={<li />} className={card}>
              <div className="flex items-center gap-3">
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white">
                {photo ? <Image src={photo} alt="" fill sizes="64px" className="object-contain p-1" /> : <Shirt className="size-5 text-neutral-400" aria-hidden />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{order.customerName}</h2>
                {/* Satu produk langsung ditulis; lebih dari itu dibuka lewat dropdown. */}
                {own.length > 1 ? (
                  // py + -my: area ketuk lebih tinggi tanpa merenggangkan barisnya.
                  <CollapsibleTrigger aria-label={`Lihat ${own.length} produk di pesanan ${order.number}`} className="group -my-1 flex cursor-pointer items-center gap-1 py-1 text-sm hover:underline">
                    Lihat {own.length} produk
                    <ChevronDown className="size-4 transition-transform group-data-panel-open:rotate-180" aria-hidden />
                  </CollapsibleTrigger>
                ) : (
                  <p className="truncate text-sm">
                    {own[0] ? `${own[0].name}${own[0].size && ` (${own[0].size})`}${own[0].qty > 1 ? ` x${own[0].qty}` : ""}` : "Tanpa barang"}
                  </p>
                )}
                <p className="text-xs text-neutral-500">
                  {orderDate.format(order.createdAt)}
                  {cancelled ? <span className="font-semibold text-red-600"> · Dibatalkan</span> : !order.paid && <span className="font-semibold text-amber-700"> · Belum bayar</span>}
                </p>
              </div>
              <Link href={`/admin/pesanan/${order.id}`} aria-label={`Detail pesanan ${order.number}`} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 hover:bg-neutral-100">
                <Eye className="size-5" aria-hidden />
              </Link>
              </div>
              {own.length > 1 && (
                <CollapsibleContent>
                  <ul className="mt-3 space-y-3 border-t border-neutral-100 pt-3">
                    {own.map((item) => (
                      <li key={item.id} className="flex items-center gap-3">
                        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-neutral-100 bg-white">
                          {item.photo ? <Image src={item.photo} alt="" fill sizes="48px" className="object-contain p-1" /> : <Shirt className="size-4 text-neutral-400" aria-hidden />}
                        </div>
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="truncate font-medium">{item.name}</p>
                          <p className="text-neutral-500">
                            {item.size && `Ukuran ${item.size} · `}
                            {item.qty} pcs
                          </p>
                        </div>
                        <p className="shrink-0 text-sm">{formatPrice(item.price * item.qty)}</p>
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              )}
            </Collapsible>
          );
        })}
      </ul>
      <Pager page={page} pages={pages} href={href} />
    </>
  );
}
