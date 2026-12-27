import { asc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmAction } from "@/components/admin/confirm-action";
import { button, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { addCategory, deleteCategory, saveCategory } from "../../actions";

export default async function CategoriesPage() {
  await requireAdmin();
  const [groups, list] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.nameId)),
    db.select({ categoryId: products.categoryId }).from(products),
  ]);

  const inputs = (nameId = "", nameEn = "") => (
    <>
      <label className="text-sm sm:col-span-2">
        Nama kategori
        <input key={`id-${nameId}`} name="nameId" required maxLength={40} defaultValue={nameId} className={`${field} mt-1`} />
      </label>
      <details className="sm:col-span-2">
        <summary className="cursor-pointer py-2 text-sm font-medium">Terjemahan Inggris (opsional)</summary>
        <input key={`en-${nameEn}`} name="nameEn" maxLength={40} defaultValue={nameEn === nameId ? "" : nameEn} aria-label="Nama kategori dalam bahasa Inggris" placeholder="Kosongkan kalau sama" className={`${field} mt-1`} />
      </details>
    </>
  );

  return (
    <>
      <h1 className="text-2xl font-semibold">Kategori</h1>
      <ActionForm action={addCategory} className={`${card} mt-5 grid gap-3 sm:grid-cols-2`}>
        {inputs()}
        <button type="submit" aria-label="Tambah kategori" className={`${button} gap-1.5 sm:col-span-2 sm:w-fit`}>
          <Plus className="size-4" aria-hidden /> Kategori
        </button>
      </ActionForm>
      <ul className="mt-3 space-y-3">
        {groups.map((group) => {
          const used = list.filter((product) => product.categoryId === group.id).length;
          return (
            <li key={group.id} className={card}>
              <p className="mb-3 text-sm text-neutral-500">{used} produk</p>
              <ActionForm action={saveCategory} className="grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="id" value={group.id} />
                {inputs(group.nameId, group.nameEn)}
                <button type="submit" className={`${button} sm:col-span-2 sm:w-fit`}>Simpan</button>
              </ActionForm>
              <div className="mt-2">
                <ConfirmAction
                  action={deleteCategory}
                  fields={{ id: group.id }}
                  title={`Hapus kategori ${group.nameId}?`}
                  description={used ? `Kategori ini masih berisi ${used} produk.` : "Kategori ini dihapus dari toko."}
                >
                  Hapus kategori
                </ConfirmAction>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
