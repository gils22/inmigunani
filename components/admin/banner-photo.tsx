"use client";

import { ImagePlus } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import type { State } from "@/app/admin/actions";
import { resetBanner, uploadBanner } from "@/app/admin/content-actions";
import type { PhotoKey } from "@/lib/content";
import { ConfirmDialog } from "./confirm-action";
import { shrink } from "./shrink";
import { button, card } from "./ui";

export function BannerPhoto({ slot, label, photo, custom, empty }: { slot: PhotoKey; label: string; photo: string; custom: boolean; empty: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function run(task: () => Promise<State>) {
    setError("");
    start(async () => {
      try {
        setError((await task()).error ?? "");
      } catch {
        setError("Gagal menyimpan foto. Periksa koneksi lalu coba lagi.");
      }
    });
  }

  function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    run(async () => {
      const blob = await shrink(file).catch(() => null);
      if (!blob) return { error: "File itu bukan foto yang bisa dibaca." };
      const data = new FormData();
      data.set("key", slot);
      data.set("file", blob);
      return uploadBanner(data);
    });
  }

  return (
    <div className={card}>
      <h3 className="text-sm font-medium">{label}</h3>
      <div className="relative mt-2 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[12px] bg-[#f4f4f4]">
        {photo ? <Image src={photo} alt="" fill sizes="(min-width: 640px) 440px, 100vw" className={slot === "logo" ? "object-contain p-4" : "object-cover"} /> : <p className="px-4 text-center text-sm text-neutral-500">{empty}</p>}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label className={`${button} gap-2 ${pending ? "pointer-events-none opacity-50" : ""}`}>
          <ImagePlus className="size-4" aria-hidden />
          {pending ? "Memproses…" : "Ganti foto"}
          <input type="file" accept="image/*" className="sr-only" aria-label={`Ganti ${label}`} onChange={(event) => upload(event.target)} />
        </label>
        {custom && (
          <ConfirmDialog
            title="Kembalikan ke bawaan?"
            description="Foto unggahan untuk bagian ini dihapus."
            confirmLabel="Ya, kembalikan"
            className="h-11 cursor-pointer px-2 text-sm font-medium underline"
            disabled={pending}
            onConfirm={() => resetBanner(slot)}
          >
            Pakai bawaan
          </ConfirmDialog>
        )}
      </div>
    </div>
  );
}
