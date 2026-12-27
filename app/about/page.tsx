import type { Metadata } from "next";
import { AboutContent } from "@/components/storefront/about-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const metadata: Metadata = {
  title: "Tentang | in.migunani",
};

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <AboutContent />
      <SiteFooter />
    </main>
  );
}
