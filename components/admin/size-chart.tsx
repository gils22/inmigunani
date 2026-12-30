"use client";

import { ImagePlus } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import type { State } from "@/app/admin/actions";
import { deleteSizeChart, uploadSizeChart } from "@/app/admin/photo-actions";
import { ConfirmDialog } from "./confirm-action";
import { shrink } from "./shrink";
import { button, card } from "./ui";

export function SizeChart({ productId, url }: { productId: string; url: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function run(task: () => Promise<State>) {
    setError("");
    start(async () => {
      try {
        setError((await task()).error ?? "");
      } catch {
        setError("Gagal menyimpan gambar. Periksa koneksi lalu coba lagi.");
      }
    });
  }

  function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    run(async () => {
      const blob = await shrink(file).catch(() => null);
      if (!blob) return { error: "File itu bukan gambar yang bisa dibaca." };
      const data = new FormData();
      data.set("productId", productId);
      data.set("file", blob);
      return uploadSizeChart(data);
    });
  }

  return (
    <section className={card}>
      <h2 className="font-semibold">Size chart</h2>
      <p className="mt-1 text-sm text-neutral-500">Tampil di halaman produk saat menu &quot;Ukuran&quot; dibuka. Kalau kosong, menunya tidak muncul.</p>
      {url && <Image src={url} alt="Size chart" width={1600} height={1600} sizes="(min-width: 640px) 440px, 100vw" className="mt-3 h-auto w-full max-w-md rounded-[12px] border border-neutral-200" />}
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className={`${button} gap-2 ${pending ? "pointer-events-none opacity-50" : ""}`}>
          <ImagePlus className="size-4" aria-hidden />
          {pending ? "Memproses…" : url ? "Ganti gambar" : "Unggah gambar"}
          <input type="file" accept="image/*" className="sr-only" aria-label="Unggah size chart" onChange={(event) => upload(event.target)} />
        </label>
        {url && (
          <ConfirmDialog
            title="Hapus size chart?"
            description="Menu Ukuran di halaman produk ini ikut hilang."
            confirmLabel="Ya, hapus"
            className="h-11 cursor-pointer px-2 text-sm font-medium underline"
            disabled={pending}
            onConfirm={() => deleteSizeChart(productId)}
          >
            Hapus
          </ConfirmDialog>
        )}
      </div>
    </section>
  );
}
