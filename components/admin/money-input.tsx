"use client";

import { useState } from "react";
import { field } from "./ui";

const format = (digits: string) => (digits ? Number(digits).toLocaleString("id-ID") : "");

/**
 * Isian harga: tampil "Rp 185.000", nilainya tetap angka polos.
 * Pakai `value` + `onValueChange`, atau `name` + `defaultValue` di dalam form.
 */
export function MoneyInput({
  name,
  value,
  defaultValue,
  onValueChange,
  required,
}: {
  name?: string;
  value?: string;
  defaultValue?: number;
  onValueChange?: (digits: string) => void;
  required?: boolean;
}) {
  const [own, setOwn] = useState(defaultValue === undefined ? "" : String(defaultValue));
  const digits = value ?? own;

  return (
    <span className="relative mt-1 block">
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-neutral-500">Rp</span>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        required={required}
        placeholder="0"
        value={format(digits)}
        onChange={(event) => {
          // Buang titik dan huruf; paling banyak 8 angka (batas yang diterima server).
          const next = event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 8);
          setOwn(next);
          onValueChange?.(next);
        }}
        className={`${field} pl-10`}
      />
      {name && <input type="hidden" name={name} value={digits} />}
    </span>
  );
}
