import { BrandStory } from "@/components/storefront/brand-story";
import { Collections } from "@/components/storefront/collections";
import { ContactBanner } from "@/components/storefront/contact-banner";
import { Hero } from "@/components/storefront/hero";
import { ProductGrid } from "@/components/storefront/product-grid";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6">
        <Hero />
        <ProductGrid />
      </div>
      <BrandStory />
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 sm:px-6 sm:pb-24">
        <Collections />
        <ContactBanner />
      </div>
      <SiteFooter />
    </main>
  );
}
