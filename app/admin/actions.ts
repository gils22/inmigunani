"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { paymentMethods } from "@/lib/payment";
import { isAdmin, requireAdmin } from "@/lib/auth/admin";
import { IDLE_COOKIE, idleCookie } from "@/lib/auth/idle";
import { auth } from "@/lib/auth/server";
import { normalizeUsername } from "@/lib/auth/username";
import { db } from "@/lib/db";
import { admins, categories, orders, products, storeSettings, variants } from "@/lib/db/schema";

export type State = { error?: string; ok?: string };

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
const count = (value: string) => (/^\d{1,8}$/.test(value) ? Number(value) : null);

export async function login(_: State, data: FormData): Promise<State> {
  // Username disimpan di tabel admins; Neon Auth sendiri hanya mengenal email.
  const username = normalizeUsername(text(data, "username"));
  const found = username
    ? await db.execute(sql`select u.email from admins a join neon_auth."user" u on u.id::text = a.user_id where a.username = ${username}`)
    : null;
  const email = found?.rows[0]?.email as string | undefined;
  if (!email) return { error: "Username atau password salah." };
  const { data: result, error } = await auth.signIn.email({ email, password: String(data.get("password") ?? "") });
  if (error || !result?.user) return { error: "Username atau password salah." };
  if (!(await isAdmin(result.user.id))) {
    await auth.signOut();
    return { error: "Akun ini bukan admin." };
  }
  (await cookies()).set(idleCookie);
  redirect("/admin");
}

export async function logout() {
  await auth.signOut();
  (await cookies()).delete(IDLE_COOKIE);
  redirect("/admin/login");
}

export async function savePayment(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const method = text(data, "paymentMethod");
  if (method && !Object.hasOwn(paymentMethods, method)) return { error: "Metode pembayaran tidak dikenal." };
  await db.update(orders).set({ paid: text(data, "paid") === "lunas", paymentMethod: method }).where(eq(orders.id, text(data, "id")));
  refresh();
  return { ok: "Pembayaran disimpan." };
}

export async function addOrder(order: {
  name: string;
  phone: string;
  address: string;
  items: { variant: string; qty: number }[];
  shipping: number;
  discount: number;
  paid: boolean;
  paymentMethod: string;
}): Promise<State> {
  await requireAdmin();
  const method = String(order.paymentMethod);
  if (method && !Object.hasOwn(paymentMethods, method)) return { error: "Metode pembayaran tidak dikenal." };
  try {
    const result = await db.execute(
      sql`select add_order(${String(order.name)}, ${String(order.phone)}, ${String(order.address)}, ${JSON.stringify(order.items)}::jsonb, ${Math.trunc(order.shipping)}::integer, ${Math.trunc(order.discount)}::integer) as number`,
    );
    // Pesanan dicatat setelah barang dikirim, jadi langsung selesai.
    await db.update(orders).set({ status: "selesai", paid: order.paid === true, paymentMethod: method }).where(eq(orders.number, Number(result.rows[0].number)));
  } catch (error) {
    const message = String((error as { cause?: Error }).cause?.message ?? (error as Error).message);
    if (message.includes("STOK_KURANG")) return { error: "Stok tidak cukup untuk salah satu barang." };
    if (message.includes("DATA_TIDAK_VALID")) return { error: "Periksa lagi nama, barang, jumlah, dan potongan." };
    throw error;
  }
  updateTag("catalog");
  redirect("/admin/pesanan");
}

export async function deleteOrder(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const id = text(data, "id");
  const [order] = await db.select({ id: orders.id }).from(orders).where(eq(orders.id, id));
  if (order) {
    // batch: stok dikembalikan (status "batal") dan pesanan dihapus bersama, atau tidak sama sekali.
    await db.batch([db.execute(sql`select set_order_status(${id}::uuid, 'batal'::order_status)`), db.delete(orders).where(eq(orders.id, id))]);
    updateTag("catalog");
  }
  redirect("/admin/pesanan");
}

export async function saveStock(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const changes: { id: string; delta: number }[] = [];
  for (const [key, value] of data.entries()) {
    if (!key.startsWith("stock:")) continue;
    const id = key.slice(6);
    const next = count(String(value));
    const before = count(text(data, `before:${id}`));
    if (next === null || before === null) return { error: "Stok harus angka 0 atau lebih." };
    if (next !== before) changes.push({ id, delta: next - before });
  }
  // Disimpan sebagai selisih, supaya pesanan yang diproses bersamaan tidak tertimpa.
  for (const { id, delta } of changes) {
    await db.update(variants).set({ stock: sql`greatest(0, ${variants.stock} + ${delta})` }).where(eq(variants.id, id));
  }
  updateTag("catalog");
  return { ok: "Stok disimpan." };
}

export async function addSize(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const productId = text(data, "productId");
  const size = text(data, "size").slice(0, 20);
  if (!size) return { error: "Isi nama ukuran." };
  const rows = await db
    .insert(variants)
    .values({ productId, size, position: sql`(select coalesce(max(position), 0) + 1 from variants where product_id = ${productId}::uuid)` })
    .onConflictDoNothing()
    .returning({ id: variants.id });
  if (rows.length === 0) return { error: "Ukuran itu sudah ada." };
  updateTag("catalog");
  return { ok: "Ukuran ditambahkan." };
}

export async function deleteSize(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const id = text(data, "id");
  // Ukuran terakhir tidak bisa dihapus: produk butuh minimal satu baris stok.
  const rows = await db
    .delete(variants)
    .where(and(eq(variants.id, id), sql`(select count(*) from variants v where v.product_id = ${variants.productId}) > 1`))
    .returning({ id: variants.id });
  if (rows.length === 0) return { error: "Ukuran terakhir tidak bisa dihapus." };
  updateTag("catalog");
  return { ok: "Ukuran dihapus." };
}

export async function saveProduct(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const nameId = text(data, "nameId");
  const nameEn = text(data, "nameEn") || nameId;
  const price = count(text(data, "price"));
  const categoryId = text(data, "categoryId");
  if (!nameId || price === null) return { error: "Nama dan harga wajib diisi." };
  // Satu poin per baris; baris Inggris yang kosong memakai teks Indonesia.
  // Tanpa text(): baris kosong di awal harus tetap dihitung supaya pasangannya tidak bergeser.
  const lines = (key: string) => String(data.get(key) ?? "").split(/\r?\n/).map((line) => line.trim().slice(0, 120));
  const english = lines("factsEn");
  const facts = lines("factsId")
    .map((id, index) => ({ id, en: english[index] || id }))
    .filter((fact) => fact.id)
    .slice(0, 10);
  await db
    .update(products)
    .set({ facts, nameId, nameEn, price, categoryId, isVisible: data.get("isVisible") === "on" })
    .where(eq(products.id, text(data, "id")));
  updateTag("catalog");
  return { ok: "Produk disimpan." };
}

export async function saveUsername(_: State, data: FormData): Promise<State> {
  const user = await requireAdmin();
  const username = normalizeUsername(text(data, "username"));
  if (!username) return { error: "3–30 huruf kecil, angka, titik, _ atau -." };
  const taken = await db.select().from(admins).where(eq(admins.username, username));
  if (taken.some((admin) => admin.userId !== user.id)) return { error: "Username sudah dipakai." };
  await db.update(admins).set({ username }).where(eq(admins.userId, user.id));
  refresh();
  return { ok: "Username disimpan. Pakai ini saat login berikutnya." };
}

export async function savePassword(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const currentPassword = String(data.get("currentPassword") ?? "");
  const newPassword = String(data.get("newPassword") ?? "");
  if (newPassword.length < 8) return { error: "Password baru minimal 8 karakter." };
  if (newPassword !== String(data.get("confirmPassword") ?? "")) return { error: "Ulangan password tidak sama." };
  const { error } = await auth.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
  if (error) return { error: "Gagal. Pastikan password lama benar." };
  return { ok: "Password diganti. Perangkat lain sudah dikeluarkan." };
}

export async function saveLowStock(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const lowStock = count(text(data, "lowStock"));
  if (lowStock === null) return { error: "Batas stok harus angka 0 atau lebih." };
  await db.update(storeSettings).set({ lowStock });
  refresh();
  return { ok: "Disimpan." };
}

export async function addCategory(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const nameId = text(data, "nameId").slice(0, 40);
  const nameEn = text(data, "nameEn").slice(0, 40) || nameId;
  const id = nameId.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!id) return { error: "Isi nama kategori." };
  const rows = await db.insert(categories).values({ id, nameId, nameEn }).onConflictDoNothing().returning({ id: categories.id });
  if (rows.length === 0) return { error: "Kategori itu sudah ada." };
  updateTag("catalog");
  return { ok: "Kategori ditambahkan." };
}

export async function saveCategory(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const nameId = text(data, "nameId").slice(0, 40);
  const nameEn = text(data, "nameEn").slice(0, 40) || nameId;
  if (!nameId) return { error: "Isi nama kategori." };
  await db.update(categories).set({ nameId, nameEn }).where(eq(categories.id, text(data, "id")));
  updateTag("catalog");
  return { ok: "Kategori disimpan." };
}

export async function deleteCategory(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  // Kategori yang masih dipakai produk tidak ikut terhapus.
  const id = text(data, "id");
  const rows = await db
    .delete(categories)
    .where(and(eq(categories.id, id), sql`not exists (select 1 from products where category_id = ${id})`))
    .returning({ id: categories.id });
  if (rows.length === 0) return { error: "Masih dipakai produk. Pindahkan atau hapus produknya dulu." };
  updateTag("catalog");
  return {};
}

export async function saveSettings(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const whatsapp = text(data, "whatsapp").replace(/\D/g, "");
  const address = text(data, "address");
  const instagram = text(data, "instagram");
  if (!/^62\d{8,13}$/.test(whatsapp)) return { error: "Nomor WhatsApp diawali 62, contoh 6281234567890." };
  if (!address || !/^https:\/\/(www\.)?instagram\.com\//.test(instagram)) return { error: "Isi alamat dan link Instagram yang benar." };
  await db.update(storeSettings).set({ whatsapp, address, instagram, hours: text(data, "hours") });
  updateTag("catalog");
  return { ok: "Info toko disimpan." };
}
