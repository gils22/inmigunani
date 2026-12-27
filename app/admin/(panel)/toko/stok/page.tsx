import { ActionForm } from "@/components/admin/action-form";
import { button, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { storeSettings } from "@/lib/db/schema";
import { saveLowStock } from "../../../actions";

export default async function LowStockPage() {
  await requireAdmin();
  const [settings] = await db.select({ lowStock: storeSettings.lowStock }).from(storeSettings);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Stok menipis</h1>
      <ActionForm action={saveLowStock} className={`${card} flex flex-col gap-3`}>
        <label className="text-sm">
          Tampilkan di Beranda kalau sisa stok
          <input key={settings.lowStock} name="lowStock" type="number" min={0} step={1} required defaultValue={settings.lowStock} className={`${field} mt-1 w-28!`} />
          <span className="mt-1 block text-neutral-500">atau kurang. Isi 0 untuk hanya menampilkan yang habis.</span>
        </label>
        <button type="submit" className={`${button} sm:w-fit`}>Simpan</button>
      </ActionForm>
    </div>
  );
}
