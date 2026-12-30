"use server";

import { asc, eq, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { sizeChartKey } from "@/lib/content";
import { db } from "@/lib/db";
import { categories, productImages, products, storeSettings, variants } from "@/lib/db/schema";
import { imageKind, MAX_BYTES } from "@/lib/image";
import { putPhoto, removePhoto } from "@/lib/storage";
import type { State } from "./actions";

const photosOf = (productId: string) => db.select().from(productImages).where(eq(productImages.productId, productId)).orderBy(asc(productImages.position));

/** Tambah foto baru, atau ganti foto `replaceId`. */
export async function uploadPhoto(data: FormData): Promise<State> {
  await requireAdmin();
  const productId = String(data.get("productId"));
  const replaceId = String(data.get("replaceId") ?? "");
  const file = data.get("file");
  if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_BYTES) return { error: "Foto kosong atau lebih dari 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = imageKind(bytes);
  if (!image) return { error: "Gunakan foto JPG, PNG, atau WebP." };

  const photos = await photosOf(productId);
  const old = photos.find((photo) => photo.id === replaceId);
  if (replaceId && !old) return { error: "Foto yang diganti sudah tidak ada." };

  const url = await putPhoto(`${productId}/${crypto.randomUUID()}.${image.ext}`, bytes, image.type);
  if (old) {
    await db.update(productImages).set({ url }).where(eq(productImages.id, old.id));
    await removePhoto(old.url);
  } else {
    await db.insert(productImages).values({ productId, url, labelId: "Foto produk", labelEn: "Product photo", position: (photos.at(-1)?.position ?? -1) + 1 });
  }
  updateTag("catalog");
  return { ok: "Foto disimpan." };
}

/** Geser foto satu langkah. Urutan 1 tampil di kartu, urutan 2 saat disorot. */
export async function movePhoto(productId: string, id: string, step: -1 | 1): Promise<State> {
  await requireAdmin();
  const photos = await photosOf(productId);
  const from = photos.findIndex((photo) => photo.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= photos.length) return {};
  [photos[from], photos[to]] = [photos[to], photos[from]];
  for (const [position, photo] of photos.entries()) {
    await db.update(productImages).set({ position }).where(eq(productImages.id, photo.id));
  }
  updateTag("catalog");
  return {};
}

export async function deletePhoto(productId: string, id: string): Promise<State> {
  await requireAdmin();
  const photos = await photosOf(productId);
  const photo = photos.find((item) => item.id === id);
  if (!photo) return {};
  // Halaman toko butuh minimal satu foto.
  if (photos.length === 1) return { error: "Produk harus punya minimal satu foto." };
  await db.delete(productImages).where(eq(productImages.id, id));
  await removePhoto(photo.url);
  updateTag("catalog");
  return {};
}

async function sizeChartOf(productId: string) {
  const [settings] = await db.select({ content: storeSettings.content }).from(storeSettings);
  return settings.content[sizeChartKey(productId)] ?? "";
}

export async function uploadSizeChart(data: FormData): Promise<State> {
  await requireAdmin();
  const productId = String(data.get("productId"));
  const [product] = /^[0-9a-f-]{36}$/.test(productId) ? await db.select({ id: products.id }).from(products).where(eq(products.id, productId)) : [];
  if (!product) return { error: "Produk tidak ditemukan." };
  const file = data.get("file");
  if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_BYTES) return { error: "Gambar kosong atau lebih dari 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = imageKind(bytes);
  if (!image) return { error: "Gunakan gambar JPG, PNG, atau WebP." };

  const old = await sizeChartOf(productId);
  const url = await putPhoto(`${productId}/${crypto.randomUUID()}.${image.ext}`, bytes, image.type);
  // Digabung dalam satu perintah supaya isian lain tidak tertimpa.
  await db.update(storeSettings).set({ content: sql`${storeSettings.content} || ${JSON.stringify({ [sizeChartKey(productId)]: url })}::jsonb` });
  await removePhoto(old);
  updateTag("catalog");
  return { ok: "Gambar disimpan." };
}

export async function deleteSizeChart(productId: string): Promise<State> {
  await requireAdmin();
  const old = await sizeChartOf(productId);
  await db.update(storeSettings).set({ content: sql`${storeSettings.content} - ${sizeChartKey(productId)}::text` });
  await removePhoto(old);
  updateTag("catalog");
  return {};
}

/** Produk baru beserta stok awal dan foto pertamanya. */
export async function addProduct(data: FormData): Promise<State> {
  await requireAdmin();
  const nameId = String(data.get("nameId") ?? "").trim().slice(0, 80);
  const price = String(data.get("price") ?? "");
  const categoryId = String(data.get("categoryId") ?? "");
  if (!nameId || !/^\d{1,8}$/.test(price)) return { error: "Nama dan harga wajib diisi." };
  const [category] = await db.select().from(categories).where(eq(categories.id, categoryId));
  if (!category) return { error: "Pilih kategori dulu." };

  // Pasangan size/stock dikirim berurutan. Tanpa ukuran: satu baris dengan size "".
  const stocks = data.getAll("stock").map(String);
  const sizes = data.getAll("size").map((size) => String(size).trim().slice(0, 20));
  if (!stocks.length || stocks.length > 12 || stocks.length !== sizes.length || !stocks.every((stock) => /^\d{1,6}$/.test(stock))) return { error: "Stok harus angka 0 atau lebih." };
  if (new Set(sizes).size !== sizes.length || (sizes.length > 1 && sizes.includes(""))) return { error: "Nama ukuran tidak boleh kosong atau sama." };

  const file = data.get("file");
  if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_BYTES) return { error: "Pilih satu foto, maksimal 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = imageKind(bytes);
  if (!image) return { error: "Gunakan foto JPG, PNG, atau WebP." };

  // Alamat halaman produk dibuat dari nama; diberi angka kalau sudah dipakai.
  const base = nameId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "produk";
  const taken = new Set((await db.select({ slug: products.slug }).from(products)).map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

  const id = crypto.randomUUID();
  const url = await putPhoto(`${id}/${crypto.randomUUID()}.${image.ext}`, bytes, image.type);
  try {
    // batch: ketiganya tersimpan bersama atau tidak sama sekali.
    await db.batch([
      db.insert(products).values({ id, slug, categoryId, nameId, nameEn: nameId, price: Number(price), isVisible: data.get("isVisible") === "on" }),
      db.insert(variants).values(sizes.map((size, position) => ({ productId: id, size, stock: Number(stocks[position]), position }))),
      db.insert(productImages).values({ productId: id, url, labelId: "Foto produk", labelEn: "Product photo", position: 0 }),
    ]);
  } catch (error) {
    await removePhoto(url);
    throw error;
  }
  updateTag("catalog");
  redirect(`/admin/produk/${id}`);
}

export async function deleteProduct(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const id = String(data.get("id"));
  const photos = await photosOf(id);
  await deleteSizeChart(id);
  // Ukuran dan foto ikut terhapus (cascade); barang di riwayat pesanan tetap menyimpan nama dan harganya.
  await db.delete(products).where(eq(products.id, id));
  updateTag("catalog");
  // Berkas dihapus belakangan: kalau gagal, hanya tersisa file yang tidak dipakai.
  await Promise.allSettled(photos.map((photo) => removePhoto(photo.url)));
  redirect("/admin/produk");
}
