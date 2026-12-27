import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactContent } from "@/components/storefront/contact-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { SHOW } from "@/lib/features";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/contact", "Kontak", "Alamat, peta, dan Instagram in.migunani di Pakualaman, Yogyakarta.");

export default function Page() {
  if (!SHOW.contactPage) notFound();

  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <ContactContent />
      <SiteFooter />
    </main>
  );
}
