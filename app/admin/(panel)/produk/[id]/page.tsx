import { Loading } from "@/components/admin/loading";
import { asc, eq } from "drizzle-orm";
import { ChevronDown, ChevronLeft, Plus, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { MoneyInput } from "@/components/admin/money-input";
import { PhotoManager } from "@/components/admin/photo-manager";
import { SizeChart } from "@/components/admin/size-chart";
import { Textarea } from "@/components/ui/textarea";
import { button, card, field } from "@/components/admin/ui";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { requireAdmin } from "@/lib/auth/admin";
import { sizeChartKey } from "@/lib/content";
import { db } from "@/lib/db";
import { categories, productImages, products, storeSettings, variants } from "@/lib/db/schema";
import { deleteProduct } from "../../../photo-actions";
import { addSize, deleteSize, saveProduct, saveStock } from "../../../actions";

export default function ProductPage({ params }: PageProps<"/admin/produk/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Product params={params} />
    </Suspense>
  );
}

async function Product({ params }: Pick<PageProps<"/admin/produk/[id]">, "params">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [[product], rows, photos, groups, [settings]] = await Promise.all([
    db.select().from(products).where(eq(products.id, id)),
    db.select().from(variants).where(eq(variants.productId, id)).orderBy(asc(variants.position)),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(asc(productImages.position)),
    db.select().from(categories).orderBy(asc(categories.nameId)),
    db.select({ content: storeSettings.content }).from(storeSettings),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-3">
      <Link href="/admin/produk" className="-ml-1 inline-flex h-11 items-center gap-1 text-sm font-medium">
        <ChevronLeft className="size-4" aria-hidden /> Semua produk
      </Link>
      <h1 className="text-2xl font-semibold">{product.nameId}</h1>

      <PhotoManager productId={product.id} photos={photos.map(({ id, url }) => ({ id, url }))} />

      <section className={card}>
        <h2 className="font-semibold">Stok</h2>
        <ActionForm action={saveStock} className="mt-3 grid grid-cols-3 gap-3 min-[400px]:grid-cols-5 sm:flex sm:flex-wrap sm:items-end">
          {rows.map((row) => (
            // key memuat stok supaya isian ikut angka terbaru.
            <label key={`${row.id}-${row.stock}`} className="min-w-0 text-sm sm:w-20">
              {row.size || "Stok"}
              <input name={`stock:${row.id}`} type="number" min={0} step={1} required defaultValue={row.stock} className={`${field} mt-1`} />
              <input type="hidden" name={`before:${row.id}`} value={row.stock} />
            </label>
          ))}
          <button type="submit" className={`${button} col-span-full`}>Simpan stok</button>
        </ActionForm>
        <Collapsible className="mt-4 border-t border-neutral-100 pt-4">
          <CollapsibleTrigger className="group flex h-11 w-full cursor-pointer items-center justify-between rounded-[12px] border border-neutral-200 px-3 text-sm font-medium sm:w-60">
            Kelola ukuran
            <ChevronDown className="size-4 transition-transform group-data-panel-open:rotate-180" aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {rows.length > 1 && (
              <div>
                <p className="text-sm text-neutral-500">Hapus ukuran</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {rows.map((row) => (
                    <ConfirmAction
                      key={row.id}
                      action={deleteSize}
                      fields={{ id: row.id }}
                      title={`Hapus ukuran ${row.size || "ini"}?`}
                      description={`Stoknya (${row.stock}) ikut terhapus.`}
                      label={`Hapus ukuran ${row.size}`}
                      className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-4 text-sm font-medium hover:border-red-500 hover:text-red-600"
                    >
                      {row.size || "Tanpa ukuran"} <X className="size-4" aria-hidden />
                    </ConfirmAction>
                  ))}
                </div>
              </div>
            )}
            <ActionForm action={addSize} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="productId" value={product.id} />
              <input name="size" required maxLength={20} placeholder="Ukuran baru" aria-label="Ukuran baru" className={`${field} w-auto! min-w-0 flex-1 sm:w-40! sm:flex-none`} />
              <button type="submit" aria-label="Tambah ukuran" className="inline-flex h-11 cursor-pointer items-center gap-1.5 text-sm font-medium">
                <Plus className="size-4" aria-hidden /> Ukuran
              </button>
            </ActionForm>
          </CollapsibleContent>
        </Collapsible>
      </section>

      <SizeChart productId={product.id} url={settings.content[sizeChartKey(product.id)] ?? ""} />

      <section className={card}>
        <h2 className="font-semibold">Detail</h2>
        <ActionForm action={saveProduct} className="mt-3 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={product.id} />
          <label className="text-sm sm:col-span-2">
            Nama produk
            <input key={product.nameId} name="nameId" required defaultValue={product.nameId} className={`${field} mt-1`} />
          </label>
          <label className="text-sm">
            Harga
            <MoneyInput key={product.price} name="price" required defaultValue={product.price} />
          </label>
          <label className="text-sm">
            Kategori
            <select key={product.categoryId} name="categoryId" defaultValue={product.categoryId} className={`${field} mt-1`}>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>{group.nameId}</option>
              ))}
            </select>
          </label>
          <label className="text-sm sm:col-span-2">
            Deskripsi (satu poin per baris)
            <Textarea key={JSON.stringify(product.facts)} name="factsId" defaultValue={product.facts.map((fact) => fact.id).join("\n")} placeholder={"Cotton Japan Aloe\nCetak plastisol"} className={`${field} mt-1 h-auto min-h-28 py-2.5`} />
          </label>
          <details className="sm:col-span-2">
            <summary className="cursor-pointer py-2 text-sm font-medium">Terjemahan Inggris (opsional)</summary>
            <p className="text-sm text-neutral-500">Yang kosong memakai teks Indonesia.</p>
            {/* Isian yang sama dengan teks Indonesia ditampilkan kosong, supaya tetap mengikuti kalau teksnya diubah. */}
            <label className="mt-3 block text-sm">
              Nama produk (Inggris)
              <input key={product.nameEn} name="nameEn" defaultValue={product.nameEn === product.nameId ? "" : product.nameEn} className={`${field} mt-1`} />
            </label>
            <label className="mt-3 block text-sm">
              Deskripsi (Inggris)
              <Textarea key={JSON.stringify(product.facts)} name="factsEn" defaultValue={product.facts.map((fact) => (fact.en === fact.id ? "" : fact.en)).join("\n").trimEnd()} className={`${field} mt-1 h-auto min-h-28 py-2.5`} />
            </label>
          </details>
          <label className="flex h-11 items-center gap-2 text-sm">
            <Checkbox key={String(product.isVisible)} name="isVisible" defaultChecked={product.isVisible} className="size-5 cursor-pointer" />
            Tampil di toko
          </label>
          <button type="submit" className={`${button} sm:col-span-2 sm:w-fit`}>Simpan detail</button>
        </ActionForm>
      </section>

      <ConfirmAction
        action={deleteProduct}
        fields={{ id: product.id }}
        title={`Hapus ${product.nameId}?`}
        description="Produk, foto, dan stoknya hilang dari toko dan tidak bisa dikembalikan. Riwayat pesanan tetap ada."
      >
        Hapus produk
      </ConfirmAction>
    </div>
  );
}
