"use client";

import { ImagePlus, Plus, X } from "lucide-react";
import { useState, useTransition } from "react";
import { addProduct } from "@/app/admin/photo-actions";
import { Checkbox } from "@/components/ui/checkbox";
import { MoneyInput } from "./money-input";
import { shrink } from "./shrink";
import { button, card, field } from "./ui";

const commonSizes = ["S", "M", "L", "XL", "XXL"];

export function ProductForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<{ file: File; preview: string }>();
  const [sizes, setSizes] = useState<string[]>([]);
  const [extra, setExtra] = useState("");
  const options = [...commonSizes, ...sizes.filter((size) => !commonSizes.includes(size))];

  function pickPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (photo) URL.revokeObjectURL(photo.preview);
    setError("");
    setPhoto({ file, preview: URL.createObjectURL(file) });
  }

  function toggle(size: string, on: boolean) {
    // Urutan mengikuti daftar pilihan, bukan urutan dicentang.
    setSizes(options.filter((option) => (option === size ? on : sizes.includes(option))));
  }

  function addExtra() {
    const size = extra.trim();
    if (size && !sizes.includes(size)) setSizes([...sizes, size]);
    setExtra("");
  }

  // onSubmit, bukan action: supaya isian tidak dikosongkan kalau server menolak.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!photo) return setError("Pilih foto produk dulu.");
    setError("");
    start(async () => {
      const blob = await shrink(photo.file).catch(() => null);
      if (!blob) return setError("Berkas itu bukan foto yang bisa dibaca.");
      data.set("file", blob);
      // Kalau berhasil, server memindahkan ke halaman produk.
      const result = await addProduct(data);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <section className={card}>
        <h2 className="font-semibold">Foto</h2>
        <p className="mt-1 text-sm text-neutral-500">Foto lain bisa ditambahkan setelah produk disimpan.</p>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- pratinjau dari berkas di perangkat
          <img src={photo.preview} alt="Pratinjau foto produk" className="mt-3 aspect-square w-40 rounded-[12px] bg-[#f4f4f4] object-contain p-2" />
        )}
        <label className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-neutral-300 px-5 text-sm font-medium sm:w-fit">
          <ImagePlus className="size-4" aria-hidden />
          {photo ? "Ganti foto" : "Pilih foto"}
          <input type="file" accept="image/*" className="sr-only" onChange={(event) => pickPhoto(event.target)} />
        </label>
      </section>

      <section className={`${card} grid gap-3 sm:grid-cols-2`}>
        <label className="text-sm sm:col-span-2">
          Nama produk
          <input name="nameId" required maxLength={80} className={`${field} mt-1`} />
        </label>
        <label className="text-sm">
          Harga
          <MoneyInput name="price" required />
        </label>
        <label className="text-sm">
          Kategori
          <select name="categoryId" required className={`${field} mt-1`}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Ukuran & stok</h2>
        <p className="mt-1 text-sm text-neutral-500">Centang ukuran yang ada. Produk tanpa ukuran biarkan kosong.</p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          {options.map((size) => (
            <label key={size} className="flex h-11 cursor-pointer items-center gap-2 text-sm">
              <Checkbox checked={sizes.includes(size)} onCheckedChange={(on) => toggle(size, on === true)} className="size-5 cursor-pointer" />
              {size}
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            value={extra}
            onChange={(event) => setExtra(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addExtra();
            }}
            maxLength={20}
            placeholder="Ukuran lain"
            aria-label="Ukuran lain"
            className={`${field} w-auto! min-w-0 flex-1 sm:w-40! sm:flex-none`}
          />
          <button type="button" onClick={addExtra} aria-label="Tambah ukuran" className="inline-flex h-11 cursor-pointer items-center gap-1.5 text-sm font-medium">
            <Plus className="size-4" aria-hidden /> Ukuran
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-5">
          {(sizes.length ? sizes : [""]).map((size) => (
            <div key={size} className="min-w-0 text-sm">
              <span className="flex items-center justify-between">
                <span className="truncate">{size || "Stok"}</span>
                {size && !commonSizes.includes(size) && (
                  <button type="button" onClick={() => toggle(size, false)} aria-label={`Hapus ukuran ${size}`} className="cursor-pointer">
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </span>
              <input type="hidden" name="size" value={size} />
              <input name="stock" type="number" inputMode="numeric" min={0} max={999999} step={1} required defaultValue={0} aria-label={size ? `Stok ukuran ${size}` : "Stok"} className={`${field} mt-1`} />
            </div>
          ))}
        </div>
      </section>

      <label className="flex h-11 items-center gap-2 text-sm">
        <Checkbox name="isVisible" defaultChecked className="size-5 cursor-pointer" />
        Tampil di toko
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className={`${button} w-full sm:w-auto`}>{pending ? "Menyimpan…" : "Simpan produk"}</button>
    </form>
  );
}
