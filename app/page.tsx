import type { Metadata } from "next";
import { BrandStory } from "@/components/storefront/brand-story";
import { Collections } from "@/components/storefront/collections";
import { ContactBanner } from "@/components/storefront/contact-banner";
import { Hero } from "@/components/storefront/hero";
import { JsonLd } from "@/components/storefront/json-ld";
import { ProductGrid } from "@/components/storefront/product-grid";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { getCatalog } from "@/lib/catalog";
import { SHOW } from "@/lib/features";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { info } = await getCatalog();
  const shop = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
      {
        "@type": "CafeOrCoffeeShop",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/apple-icon.png"),
        image: absoluteUrl("/foto/kedai.jpg"),
        telephone: `+${info.whatsapp}`,
        address: { "@type": "PostalAddress", streetAddress: info.address, addressLocality: "Yogyakarta", addressCountry: "ID" },
        sameAs: [info.instagram],
        hasMap: info.mapsUrl,
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-black">
      <JsonLd data={shop} />
      <SiteHeader />
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6">
        <Hero />
        <ProductGrid />
      </div>
      {SHOW.story && <BrandStory />}
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 sm:px-6 sm:pb-24">
        {SHOW.collections && <Collections />}
        {SHOW.social && <ContactBanner />}
      </div>
      <SiteFooter />
    </main>
  );
}
