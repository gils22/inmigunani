import type { Metadata } from "next";

// Alamat resmi web. Kalau sudah punya domain sendiri, isi SITE_URL di Vercel lalu deploy ulang.
export const SITE_URL = (process.env.SITE_URL || "https://inmigunani.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "in.migunani";

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;

/** Judul, deskripsi, dan alamat resmi satu halaman. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return { title, description, alternates: { canonical: path } };
}
