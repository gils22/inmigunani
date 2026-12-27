"use client";

import { Minus, Plus } from "lucide-react";
import { useLang } from "./language";

export function Quantity({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const lang = useLang();
  const button = "flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-neutral-100 disabled:cursor-default disabled:opacity-30";

  return (
    <div className="inline-flex items-center rounded-full border border-neutral-200 p-0.5">
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={lang === "id" ? "Kurangi jumlah" : "Decrease quantity"}>
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="w-8 text-center text-sm font-medium tabular-nums">{value}</span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= 99} aria-label={lang === "id" ? "Tambah jumlah" : "Increase quantity"}>
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
