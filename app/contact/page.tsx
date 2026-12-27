import type { Metadata } from "next";
import { ContactContent } from "@/components/storefront/contact-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const metadata: Metadata = {
  title: "Kontak | in.migunani",
};

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <ContactContent />
      <SiteFooter />
    </main>
  );
}
