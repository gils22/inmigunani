import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { sizeChartKey } from "./content";
import { db } from "./db";
import { categories, productImages, products, storeSettings, variants } from "./db/schema";
import { isSoldOut, type Catalog } from "./products";

/** Katalog yang tampil di toko. Dashboard menyegarkannya lewat updateTag("catalog"). */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const [productRows, imageRows, variantRows, categoryRows, [settings]] = await Promise.all([
    db.select().from(products).where(eq(products.isVisible, true)).orderBy(asc(products.createdAt), asc(products.slug)),
    db.select().from(productImages).orderBy(asc(productImages.position)),
    db.select().from(variants).orderBy(asc(variants.position)),
    db.select().from(categories),
    db.select().from(storeSettings),
  ]);

  return {
    products: productRows.map((product) => {
      const own = variantRows.filter((variant) => variant.productId === product.id);
      return {
        slug: product.slug,
        category: product.categoryId,
        name: { id: product.nameId, en: product.nameEn },
        price: product.price,
        facts: product.facts,
        sizeChart: settings.content[sizeChartKey(product.id)] ?? "",
        images: imageRows
          .filter((image) => image.productId === product.id)
          .map((image) => ({ src: image.url, label: { id: image.labelId, en: image.labelEn } })),
        sizes: own.map((variant) => variant.size).filter(Boolean),
        stock: Object.fromEntries(own.map((variant) => [variant.size, variant.stock])),
      };
    })
      // Stok habis selalu di bawah; urutan lainnya tetap.
      .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b))),
    categories: Object.fromEntries(categoryRows.map((row) => [row.id, { id: row.nameId, en: row.nameEn }])),
    content: settings.content,
    info: {
      whatsapp: settings.whatsapp,
      address: settings.address,
      hours: settings.hours,
      instagram: settings.instagram,
      instagramHandle: "@" + new URL(settings.instagram).pathname.replaceAll("/", ""),
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`in.migunani, ${settings.address}`),
    },
  };
}
