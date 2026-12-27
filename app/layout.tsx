import type { Metadata } from "next";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { CatalogProvider } from "@/components/storefront/catalog-context";
import { CheckoutDialog } from "@/components/storefront/checkout-dialog";
import { getCatalog } from "@/lib/catalog";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "in.migunani | Kedai kopi di Yogyakarta", template: `%s | ${SITE_NAME}` },
  description: "in.migunani, kedai kopi di Pakualaman, Yogyakarta. Lihat suasana kedai, kopi, dan merchandise kami.",
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "id_ID" },
  twitter: { card: "summary_large_image" },
  // Kode verifikasi Google Search Console, diisi lewat variabel di Vercel.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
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
