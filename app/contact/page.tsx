import type { Metadata } from "next";
import { ContactContent } from "@/components/storefront/contact-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/contact", "Kontak", "Alamat, peta, dan Instagram in.migunani di Pakualaman, Yogyakarta.");

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <ContactContent />
      <SiteFooter />
    </main>
  );
}
