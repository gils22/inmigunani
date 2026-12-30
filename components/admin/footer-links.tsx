"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { saveFooterLinks } from "@/app/admin/content-actions";
import { MAX_FOOTER_LINKS, type FooterLink } from "@/lib/footer";
import { ActionForm } from "./action-form";
import { button, card, field } from "./ui";

export function FooterLinks({ links }: { links: FooterLink[] }) {
  // id tetap per baris, supaya isian tidak tertukar saat satu baris dihapus.
  // Isian dikendalikan state: React mengosongkan form setelah aksi, termasuk kalau gagal.
  const next = useRef(links.length);
  const [rows, setRows] = useState(() => links.map((link, id) => ({ ...link, id })));

  const edit = (id: number, key: keyof FooterLink, value: string) => setRows(rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)));

  return (
    <ActionForm action={saveFooterLinks} className={`${card} flex flex-col gap-3`}>
      <div>
        <h2 className="font-semibold">Menu footer</h2>
        <p className="mt-1 text-sm text-neutral-500">Tautan diawali https:// untuk web lain, atau / untuk halaman di web ini.</p>
      </div>
      {rows.map((row, index) => (
        <fieldset key={row.id} className="grid gap-2 rounded-[12px] border border-neutral-200 p-3 sm:grid-cols-2">
          <legend className="px-1 text-sm font-medium">Menu {index + 1}</legend>
          <input name="label" required maxLength={40} value={row.label} onChange={(event) => edit(row.id, "label", event.target.value)} placeholder="Nama menu" aria-label={`Nama menu ${index + 1}`} className={field} />
          <input name="en" maxLength={40} value={row.en} onChange={(event) => edit(row.id, "en", event.target.value)} placeholder="Inggris (opsional)" aria-label={`Nama Inggris menu ${index + 1}`} className={field} />
          <input name="url" required maxLength={300} value={row.url} onChange={(event) => edit(row.id, "url", event.target.value)} placeholder="https://…" aria-label={`Tautan menu ${index + 1}`} autoCapitalize="none" className={`${field} sm:col-span-2`} />
          <button type="button" onClick={() => setRows(rows.filter((item) => item.id !== row.id))} className="inline-flex h-11 cursor-pointer items-center gap-2 justify-self-start text-sm font-medium text-red-600">
            <Trash2 className="size-4" aria-hidden /> Hapus
          </button>
        </fieldset>
      ))}
      {rows.length < MAX_FOOTER_LINKS && (
        <button type="button" onClick={() => setRows([...rows, { label: "", en: "", url: "", id: next.current++ }])} className="inline-flex h-11 cursor-pointer items-center gap-1.5 self-start text-sm font-medium">
          <Plus className="size-4" aria-hidden /> Menu
        </button>
      )}
      <button type="submit" className={`${button} sm:w-fit`}>Simpan</button>
    </ActionForm>
  );
}
