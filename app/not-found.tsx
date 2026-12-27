import type { Metadata } from "next";
import { NotFoundContent } from "@/components/storefront/not-found-content";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SiteHeader } from "@/components/storefront/site-header";

export const metadata: Metadata = { title: "404 | in.migunani" };

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader />
      <NotFoundContent />
      <SiteFooter />
    </main>
  );
}
