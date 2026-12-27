import type { Metadata } from "next";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { CatalogProvider } from "@/components/storefront/catalog-context";
import { CheckoutDialog } from "@/components/storefront/checkout-dialog";
import { getCatalog } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: "in.migunani | Kedai kopi di Yogyakarta",
  description: "in.migunani, kedai kopi di Pakualaman, Yogyakarta. Lihat suasana kedai, kopi, dan merchandise kami.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const catalog = await getCatalog();

  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <CatalogProvider value={catalog}>
          {children}
          <CartDrawer />
          <CheckoutDialog />
        </CatalogProvider>
      </body>
    </html>
  );
}
