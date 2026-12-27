import type { Metadata } from "next";
import { ProductList } from "@/components/storefront/product-list";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/products", "Produk", "Merchandise in.migunani dari kedai kopi di Pakualaman, Yogyakarta. Lihat produk dan harganya, lalu pesan lewat WhatsApp.");

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <ProductList />
      <SiteFooter />
    </main>
  );
}
