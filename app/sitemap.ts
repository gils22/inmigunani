import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { isShown } from "@/lib/features";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  return [
    ...["/", "/products", "/about", "/contact", "/privacy"].filter(isShown).map((path) => ({ url: absoluteUrl(path) })),
    ...products.map((product) => ({ url: absoluteUrl(`/products/${product.slug}`), images: product.images.map((image) => absoluteUrl(image.src)) })),
  ];
}
