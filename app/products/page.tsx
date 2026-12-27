import type { Metadata } from "next";
import { ProductList } from "@/components/storefront/product-list";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const metadata: Metadata = {
  title: "Semua Produk | in.migunani",
};

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <ProductList />
      <SiteFooter />
    </main>
  );
}
