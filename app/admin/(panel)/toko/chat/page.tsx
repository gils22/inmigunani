import { ActionForm } from "@/components/admin/action-form";
import { TextSection } from "@/components/admin/text-section";
import { button, card, field } from "@/components/admin/ui";
import { Textarea } from "@/components/ui/textarea";
import { requireAdmin } from "@/lib/auth/admin";
import { textFor } from "@/lib/content";
import { db } from "@/lib/db";
import { storeSettings } from "@/lib/db/schema";
import { defaultRecap, recapFields } from "@/lib/recap";
import { saveRecap } from "../../../content-actions";

export default async function ChatTemplatePage() {
  await requireAdmin();
  const [{ content }] = await db.select({ content: storeSettings.content }).from(storeSettings);
  const example = [
    textFor(content, "chatGreeting", "id"),
    "1. Kaos in.migunani Putih (M) x1 = Rp 185.000",
    "Total: Rp 185.000",
    textFor(content, "chatNote", "id"),
    "",
    "Data pemesan:",
    "Nama: Budi",
    "Nomor telepon: 0812 3456 7890",
    "Alamat: Jalan Contoh No. 1",
  ].join("\n");
  const recap = content.recapTemplate || defaultRecap;

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Template chat</h1>
      <h2 className="pt-2 font-semibold">Chat pesanan dari pembeli</h2>
      <p className="text-sm text-neutral-500">Daftar barang dan data pemesan dibuat otomatis dan susunannya tetap, supaya bisa dibaca fitur isi otomatis.</p>
      <TextSection section="chat" content={content} />
      <section className={card}>
        <h2 className="font-semibold">Contoh pesan</h2>
        <p className="mt-2 whitespace-pre-line rounded-[12px] bg-[#e7f7df] p-3 text-sm">{example}</p>
      </section>

      <h2 className="pt-4 font-semibold">Rekap untuk pembeli (Salin rekap)</h2>
      <ActionForm action={saveRecap} className={`${card} flex flex-col gap-3`}>
        <label className="text-sm">
          Isi template
          <Textarea key={recap} name="recapTemplate" maxLength={1500} defaultValue={recap} className={`${field} mt-1 h-auto min-h-48 py-2.5`} />
        </label>
        <p className="text-sm text-neutral-500">Kata dalam kurung kurawal diganti otomatis. Baris ongkir dan potongan hilang kalau nilainya nol. Kosongkan lalu simpan untuk kembali ke bawaan.</p>
        <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
          {Object.entries(recapFields).map(([key, label]) => (
            <div key={key} className="flex gap-2">
              <dt className="font-mono">{`{${key}}`}</dt>
              <dd className="text-neutral-500">{label}</dd>
            </div>
          ))}
        </dl>
        <button type="submit" className={`${button} sm:w-fit`}>Simpan template rekap</button>
      </ActionForm>
    </div>
  );
}
