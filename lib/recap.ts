// Template "Salin rekap". Admin bisa mengubahnya di Kelola toko → Template chat.

import { formatPrice } from "./products";

export const defaultRecap = `Halo {nama}, ini rekap pesanan #{nomor}:
{barang}
Ongkir = {ongkir}
Potongan = - {potongan}
Total: {total}
Pembayaran: {pembayaran}`;

export const recapFields = {
  nama: "Nama pembeli",
  nomor: "Nomor pesanan",
  tanggal: "Tanggal pesanan",
  barang: "Daftar barang",
  ongkir: "Ongkir",
  potongan: "Potongan",
  total: "Total",
  pembayaran: "Status dan metode bayar",
  alamat: "Alamat",
  telepon: "Nomor telepon",
};

export type RecapData = Record<Exclude<keyof typeof recapFields, "ongkir" | "potongan" | "total">, string> & { ongkir: number; potongan: number; total: number };

export function renderRecap(template: string, data: RecapData) {
  return (
    template
      .split("\n")
      // Baris ongkir/potongan hilang kalau nilainya nol.
      .filter((line) => !(line.includes("{ongkir}") && !data.ongkir) && !(line.includes("{potongan}") && !data.potongan))
      .join("\n")
      .replace(/\{(\w+)\}/g, (whole, key: string) => {
        if (!Object.hasOwn(recapFields, key)) return whole;
        const value = data[key as keyof RecapData];
        return typeof value === "number" ? formatPrice(value) : value;
      })
  );
}
