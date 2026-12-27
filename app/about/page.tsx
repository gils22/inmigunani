import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutContent } from "@/components/storefront/about-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { SHOW } from "@/lib/features";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/about", "Tentang", "Kenalan dengan in.migunani, kedai kopi di Pakualaman, Yogyakarta.");

export default function Page() {
  if (!SHOW.aboutPage) notFound();

  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <AboutContent />
      <SiteFooter />
    </main>
  );
}
