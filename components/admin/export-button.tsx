"use client";

import { Download } from "lucide-react";

export type ExportRow = (string | number)[];

// Titik koma: pemisah bawaan Excel berbahasa Indonesia.
function cell(value: string | number) {
  let text = String(value);
  // Teks dari chat pembeli yang diawali = + - @ bisa dijalankan Excel sebagai rumus.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** Unduh tabel sebagai CSV yang bisa dibuka di Excel atau Google Sheets. */
export function ExportButton({ rows, filename }: { rows: ExportRow[]; filename: string }) {
  function download() {
    // BOM: supaya Excel membaca huruf dan tanda baca dengan benar.
    const csv = "\uFEFF" + rows.map((row) => row.map(cell).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <button type="button" onClick={download} disabled={rows.length < 2} className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white text-sm font-medium transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40 sm:w-80">
      <Download className="size-4" aria-hidden /> Unduh Excel (CSV)
    </button>
  );
}
