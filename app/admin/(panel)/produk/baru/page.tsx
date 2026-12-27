import { asc } from "drizzle-orm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";

export default async function NewProductPage() {
  await requireAdmin();
  const groups = await db.select().from(categories).orderBy(asc(categories.nameId));

  return (
    <div className="space-y-3">
      <Link href="/admin/produk" className="-ml-1 inline-flex h-11 items-center gap-1 text-sm font-medium">
        <ChevronLeft className="size-4" aria-hidden /> Semua produk
      </Link>
      <h1 className="text-2xl font-semibold">Tambah produk</h1>
      {groups.length ? (
        <ProductForm categories={groups.map((group) => ({ id: group.id, name: group.nameId }))} />
      ) : (
        <p className={`${card} text-sm`}>
          Buat <Link href="/admin/kategori" className="font-medium underline">kategori</Link> dulu sebelum menambah produk.
        </p>
      )}
    </div>
  );
}
