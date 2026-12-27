import { asc, eq } from "drizzle-orm";
import { OrderForm } from "@/components/admin/order-form";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { products, variants } from "@/lib/db/schema";

export default async function NewOrderPage() {
  await requireAdmin();
  const options = await db
    .select({ id: variants.id, nameId: products.nameId, nameEn: products.nameEn, size: variants.size, price: products.price, stock: variants.stock })
    .from(variants)
    .innerJoin(products, eq(variants.productId, products.id))
    .orderBy(asc(products.nameId), asc(variants.position));

  return (
    <>
      <h1 className="text-2xl font-semibold">Pesanan baru</h1>
      <p className="mt-1 text-sm text-neutral-500">Catat setelah barang dikirim. Saat disimpan, pesanan langsung selesai dan stok berkurang.</p>
      <OrderForm variants={options} />
    </>
  );
}
