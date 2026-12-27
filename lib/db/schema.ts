import { sql } from "drizzle-orm";
import { bigint, boolean, check, date, integer, jsonb, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: text().primaryKey(),
  nameId: text("name_id").notNull(),
  nameEn: text("name_en").notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    categoryId: text("category_id").notNull().references(() => categories.id),
    nameId: text("name_id").notNull(),
    nameEn: text("name_en").notNull(),
    price: integer().notNull(),
    facts: jsonb().$type<{ id: string; en: string }[]>().notNull().default([]),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("products_price_check", sql`${t.price} >= 0`)],
);

export const productImages = pgTable("product_images", {
  id: uuid().primaryKey().defaultRandom(),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  url: text().notNull(),
  labelId: text("label_id").notNull().default(""),
  labelEn: text("label_en").notNull().default(""),
  position: integer().notNull().default(0), // 0 = foto kartu, 1 = foto saat hover
});

// Stok per ukuran. Produk tanpa ukuran punya satu baris dengan size "".
export const variants = pgTable(
  "variants",
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    size: text().notNull().default(""),
    stock: integer().notNull().default(0),
    position: integer().notNull().default(0),
  },
  (t) => [unique().on(t.productId, t.size), check("variants_stock_check", sql`${t.stock} >= 0`)],
);

export const storeSettings = pgTable("store_settings", {
  id: boolean().primaryKey().default(true), // selalu satu baris
  whatsapp: text().notNull(),
  address: text().notNull(),
  hours: text().notNull().default(""),
  instagram: text().notNull(),
  // Tidak dipakai lagi; dibiarkan supaya tidak perlu menghapus kolom.
  paymentInfo: text("payment_info").notNull().default(""),
  lowStock: integer("low_stock").notNull().default(3),
  content: jsonb().$type<Record<string, string>>().notNull().default({}), // lihat lib/content.ts
});

// Belum dipakai: fitur pengeluaran disembunyikan sementara.
export const expenses = pgTable("expenses", {
  id: uuid().primaryKey().defaultRandom(),
  date: date().notNull(),
  note: text().notNull(),
  amount: integer().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderStatus = pgEnum("order_status", ["baru", "diproses", "dikirim", "selesai", "batal"]);

export const orders = pgTable("orders", {
  id: uuid().primaryKey().defaultRandom(),
  number: bigint({ mode: "number" }).generatedAlwaysAsIdentity().unique(),
  status: orderStatus().notNull().default("baru"),
  customerName: text("customer_name").notNull(),
  phone: text().notNull(),
  address: text().notNull(),
  shipping: integer().notNull().default(0),
  discount: integer().notNull().default(0),
  total: integer().notNull(),
  stockTaken: boolean("stock_taken").notNull().default(false),
  paid: boolean().notNull().default(false),
  paymentMethod: text("payment_method").notNull().default(""), // "", "transfer", "tunai", "qris"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Nama, ukuran, dan harga disalin supaya riwayat tidak berubah saat produk diubah.
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id").references(() => variants.id, { onDelete: "set null" }),
    productName: text("product_name").notNull(),
    size: text().notNull(),
    price: integer().notNull(),
    qty: integer().notNull(),
  },
  (t) => [check("order_items_qty_check", sql`${t.qty} between 1 and 20`)],
);

// Akun Neon Auth yang boleh membuka dashboard.
export const admins = pgTable("admins", {
  userId: text("user_id").primaryKey(),
  username: text().unique(),
});
