"use client";

import { ArrowLeft, ArrowRight, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import type { State } from "@/app/admin/actions";
import { deletePhoto, movePhoto, uploadPhoto } from "@/app/admin/photo-actions";
import { ConfirmDialog } from "./confirm-action";
import { shrink } from "./shrink";
import { button, card } from "./ui";

const tool = "flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-neutral-100 disabled:cursor-default disabled:opacity-25";

export function PhotoManager({ productId, photos }: { productId: string; photos: { id: string; url: string }[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function run(task: () => Promise<State>) {
    setError("");
    start(async () => {
      try {
        const result = await task();
        if (result.error) setError(result.error);
      } catch {
        setError("Gagal menyimpan foto. Periksa koneksi lalu coba lagi.");
      }
    });
  }

  function upload(input: HTMLInputElement, replaceId = "") {
    const files = [...(input.files ?? [])];
    input.value = "";
    if (!files.length) return;
    run(async () => {
      for (const file of files) {
        const data = new FormData();
        data.set("productId", productId);
        data.set("replaceId", replaceId);
        const blob = await shrink(file).catch(() => null);
        if (!blob) return { error: `${file.name} bukan foto yang bisa dibaca.` };
        data.set("file", blob);
        const result = await uploadPhoto(data);
        if (result.error) return result;
      }
      return {};
    });
  }

  return (
    <section className={card}>
      <h2 className="font-semibold">Foto</h2>
      <p className="mt-1 text-sm text-neutral-500">Foto pertama tampil di toko, foto kedua muncul saat disorot.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, index) => (
          <li key={photo.id} className="overflow-hidden rounded-[12px] border border-neutral-200">
            <div className="relative aspect-square bg-[#f4f4f4]">
              <Image src={photo.url} alt={`Foto ${index + 1}`} fill sizes="(min-width: 640px) 220px, 50vw" className="object-contain p-2" />
              <span className="absolute left-2 top-2 rounded-full bg-black px-2 py-0.5 text-xs text-white">{index === 0 ? "Utama" : index + 1}</span>
            </div>
            <div className="grid grid-cols-4 justify-items-center">
              <button type="button" className={tool} disabled={pending || index === 0} onClick={() => run(() => movePhoto(productId, photo.id, -1))} aria-label={`Geser foto ${index + 1} ke depan`}>
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <button type="button" className={tool} disabled={pending || index === photos.length - 1} onClick={() => run(() => movePhoto(productId, photo.id, 1))} aria-label={`Geser foto ${index + 1} ke belakang`}>
                <ArrowRight className="size-4" aria-hidden />
              </button>
              <label className={`${tool} ${pending ? "pointer-events-none opacity-25" : ""}`} title="Ganti foto">
                <RefreshCw className="size-4" aria-hidden />
                <input type="file" accept="image/*" className="sr-only" aria-label={`Ganti foto ${index + 1}`} onChange={(event) => upload(event.target, photo.id)} />
              </label>
              <ConfirmDialog
                title={`Hapus foto ${index + 1}?`}
                description="Foto ini dihapus dari produk dan tidak bisa dikembalikan."
                label={`Hapus foto ${index + 1}`}
                className={`${tool} text-red-600`}
                disabled={pending || photos.length === 1}
                onConfirm={() => deletePhoto(productId, photo.id)}
              >
                <Trash2 className="size-4" aria-hidden />
              </ConfirmDialog>
            </div>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <label className={`${button} mt-3 w-full gap-2 sm:w-auto ${pending ? "pointer-events-none opacity-50" : ""}`}>
        <ImagePlus className="size-4" aria-hidden />
        {pending ? "Memproses…" : "Foto"}
        <input type="file" accept="image/*" multiple aria-label="Tambah foto" className="sr-only" onChange={(event) => upload(event.target)} />
      </label>
    </section>
  );
}
