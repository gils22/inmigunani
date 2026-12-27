import "server-only";
import { inArray, sql } from "drizzle-orm";
import { db } from "./db";
import { orderItems } from "./db/schema";

export const orderDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

/** Barang dari beberapa pesanan, beserta foto produknya (kosong kalau ukurannya sudah dihapus). */
export function itemsOf(orderIds: string[]) {
  return db
    .select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      name: orderItems.productName,
      size: orderItems.size,
      price: orderItems.price,
      qty: orderItems.qty,
      photo: sql<string | null>`(select pi.url from product_images pi join variants v on v.product_id = pi.product_id where v.id = "order_items"."variant_id" order by pi.position limit 1)`,
    })
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds));
}
