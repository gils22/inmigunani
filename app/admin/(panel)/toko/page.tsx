import { ActionForm } from "@/components/admin/action-form";
import { button, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { storeSettings } from "@/lib/db/schema";
import { saveSettings } from "../../actions";

export default async function StorePage() {
  await requireAdmin();
  const [settings] = await db.select().from(storeSettings);
  const inputs = [
    { name: "whatsapp", label: "Nomor WhatsApp (diawali 62)", value: settings.whatsapp, required: true },
    { name: "address", label: "Alamat", value: settings.address, required: true },
    { name: "hours", label: "Jam buka (kosongkan untuk mengarahkan ke Instagram)", value: settings.hours, required: false },
    { name: "instagram", label: "Link Instagram", value: settings.instagram, required: true },
  ];

  return (
    <>
      <h1 className="text-2xl font-semibold">Info toko</h1>
      <ActionForm action={saveSettings} className={`${card} mt-5 flex flex-col gap-3`}>
        {inputs.map((input) => (
          <label key={`${input.name}-${input.value}`} className="text-sm">
            {input.label}
            <input name={input.name} required={input.required} defaultValue={input.value} className={`${field} mt-1`} />
          </label>
        ))}
        <button type="submit" className={`${button} w-fit`}>Simpan</button>
      </ActionForm>
    </>
  );
}
