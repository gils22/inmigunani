import { Loading } from "@/components/admin/loading";
import { eq } from "drizzle-orm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { CopyButton } from "@/components/admin/copy-button";
import { button, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { orders, storeSettings } from "@/lib/db/schema";
import { itemsOf, orderDate } from "@/lib/orders";
import { paymentMethods } from "@/lib/payment";
import { formatPrice } from "@/lib/products";
import { defaultRecap, renderRecap } from "@/lib/recap";
import { deleteOrder, savePayment } from "../../../actions";

export default function OrderPage({ params }: PageProps<"/admin/pesanan/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/admin/pesanan/[id]">, "params">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [[order], items, [settings]] = await Promise.all([
    db.select().from(orders).where(eq(orders.id, id)),
    itemsOf([id]),
    db.select({ content: storeSettings.content }).from(storeSettings),
  ]);
  if (!order) notFound();

  const cancelled = order.status === "batal";
  const method = paymentMethods[order.paymentMethod as keyof typeof paymentMethods];
  const recap = renderRecap(settings.content.recapTemplate || defaultRecap, {
    nama: order.customerName,
    nomor: String(order.number),
    tanggal: orderDate.format(order.createdAt),
    barang: items.map((item) => `${item.name}${item.size && ` (${item.size})`} x${item.qty} = ${formatPrice(item.price * item.qty)}`).join("\n"),
    ongkir: order.shipping,
    potongan: order.discount,
    total: order.total,
    pembayaran: `${order.paid ? "Lunas" : "Belum bayar"}${method ? ` (${method})` : ""}`,
    alamat: order.address,
    telepon: order.phone,
  });

  return (
    <div className="space-y-3">
      <Link href="/admin/pesanan" className="-ml-1 inline-flex h-11 items-center gap-1 text-sm font-medium">
        <ChevronLeft className="size-4" aria-hidden /> Semua pesanan
      </Link>
      <div>
        <h1 className="text-2xl font-semibold">Pesanan #{order.number}</h1>
        <p className="text-sm text-neutral-500">
          {orderDate.format(order.createdAt)} · {cancelled ? <span className="font-semibold text-red-600">Dibatalkan</span> : "Selesai"}
        </p>
      </div>

      <section className={card}>
        <h2 className="font-semibold">Pembeli</h2>
        <p className="mt-2 text-sm">{order.customerName}</p>
        {order.phone && <a href={`tel:${order.phone.replace(/[^0-9+]/g, "")}`} className="inline-block py-1 text-sm underline">{order.phone}</a>}
        {order.address && <p className="text-sm text-neutral-600">{order.address}</p>}
      </section>

      <section className={card}>
        <h2 className="font-semibold">Barang</h2>
        <dl className="mt-2 space-y-1.5 text-sm">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <dt>
                {item.name}{item.size && ` (${item.size})`} x{item.qty}
                <span className="block text-xs text-neutral-500">{formatPrice(item.price)} per pcs</span>
              </dt>
              <dd className="shrink-0">{formatPrice(item.price * item.qty)}</dd>
            </div>
          ))}
          {order.shipping > 0 && <div className="flex justify-between"><dt>Ongkir</dt><dd>{formatPrice(order.shipping)}</dd></div>}
          {order.discount > 0 && <div className="flex justify-between"><dt>Potongan</dt><dd>- {formatPrice(order.discount)}</dd></div>}
          <div className="flex justify-between border-t border-neutral-100 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </section>

      {!cancelled && (
        <section className={card}>
          <h2 className="font-semibold">Pembayaran</h2>
          <ActionForm action={savePayment} className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
            <input type="hidden" name="id" value={order.id} />
            {/* key: form di-reset React setelah action, jadi pilihan ikut data terbaru. */}
            <label className="text-sm">
              Status
              <select key={String(order.paid)} name="paid" defaultValue={order.paid ? "lunas" : "belum"} className={`${field} mt-1`}>
                <option value="belum">Belum bayar</option>
                <option value="lunas">Lunas</option>
              </select>
            </label>
            <label className="text-sm">
              Metode
              <select key={order.paymentMethod} name="paymentMethod" defaultValue={order.paymentMethod} className={`${field} mt-1`}>
                <option value="">Belum dipilih</option>
                {Object.entries(paymentMethods).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={`${button} col-span-2 sm:w-fit`}>Simpan pembayaran</button>
          </ActionForm>
        </section>
      )}

      <section className={card}>
        <h2 className="font-semibold">Rekap untuk pembeli</h2>
        <p className="mt-2 whitespace-pre-line rounded-[12px] bg-[#e7f7df] p-3 text-sm">{recap}</p>
        <div className="mt-3">
          <CopyButton text={recap} />
        </div>
      </section>

      <ConfirmAction
        action={deleteOrder}
        fields={{ id: order.id }}
        title={`Hapus pesanan #${order.number}?`}
        description={cancelled ? "Data pesanan ini hilang dan tidak bisa dikembalikan." : "Stok barangnya dikembalikan. Data pesanan ini hilang dari riwayat dan keuangan, dan tidak bisa dikembalikan."}
      >
        Hapus pesanan
      </ConfirmAction>
    </div>
  );
}
