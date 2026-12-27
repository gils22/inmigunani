import type { Metadata } from "next";
import { PrivacyContent } from "@/components/storefront/privacy-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata("/privacy", "Privacy Policy", "Data apa yang dipakai di web in.migunani, dan untuk apa.");

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <PrivacyContent />
      <SiteFooter />
    </main>
  );
}
