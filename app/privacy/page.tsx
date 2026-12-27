import type { Metadata } from "next";
import { PrivacyContent } from "@/components/storefront/privacy-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const metadata: Metadata = { title: "Privacy Policy | in.migunani" };

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <PrivacyContent />
      <SiteFooter />
    </main>
  );
}
