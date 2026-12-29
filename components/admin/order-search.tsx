"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/ui/spinner";
import { field } from "./ui";

/** Cari nama pembeli sambil mengetik. Rentang tanggal yang sedang dipilih tetap dipakai. */
export function OrderSearch({ search, from, to }: { search: string; from: string; to: string }) {
  const router = useRouter();
  const [value, setValue] = useState(search);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function change(next: string, delay = 300) {
    setValue(next);
    // Tunggu sebentar setelah ketikan terakhir, supaya tidak memuat di setiap huruf.
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams(from ? { dari: from, sampai: to } : {});
      if (next.trim()) params.set("cari", next.trim());
      // replace: tombol "kembali" tidak perlu melewati tiap huruf yang diketik.
      start(() => router.replace(params.size ? `/admin/pesanan?${params}` : "/admin/pesanan", { scroll: false }));
    }, delay);
  }

  return (
    <div role="search" className="relative sm:w-96">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" aria-hidden />
      {/* type="text": tombol hapusnya dibuat sendiri supaya sama di semua browser. */}
      <input ref={input} type="text" inputMode="search" enterKeyHint="search" value={value} onChange={(event) => change(event.target.value)} maxLength={60} placeholder="Cari nama pembeli" aria-label="Cari nama pembeli" className={`${field} h-11 px-10!`} />
      {pending ? (
        <Spinner className="absolute right-3 top-1/2 -mt-2 text-neutral-500" />
      ) : (
        value && (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              change("", 0);
              input.current?.focus();
            }}
            className="absolute right-0 top-0 flex size-11 cursor-pointer items-center justify-center text-neutral-500"
          >
            <X className="size-4" aria-hidden />
          </button>
        )
      )}
    </div>
  );
}
