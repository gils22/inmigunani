import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Loading } from "@/components/admin/loading";
import { Suspense, type ReactNode } from "react";
import { IdleLogout } from "@/components/admin/idle-logout";
import { AdminMenu } from "@/components/admin/menu";
import { AdminNav } from "@/components/admin/nav";
import { getCatalog } from "@/lib/catalog";
import { photoFor } from "@/lib/content";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };
// viewport-fit: supaya tab bar tidak tertutup garis gestur di ponsel.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { content } = await getCatalog();
  return (
    <div className="min-h-screen bg-[#f4f4f4] text-black">
      <IdleLogout />
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[960px] items-center gap-4 px-4 md:h-16">
          <Link href="/admin" className="mr-auto">
            <Image src={photoFor(content, "logo")} alt="in.migunani, dashboard" width={160} height={54} priority className="h-auto max-h-10 w-[104px] object-contain object-left" />
          </Link>
          <Suspense>
            <AdminNav />
          </Suspense>
          <Suspense fallback={<span className="size-11" />}>
            <AdminMenu />
          </Suspense>
        </div>
      </header>
      {/* pb: ruang untuk tab bar di ponsel. */}
      <main className="mx-auto max-w-[960px] px-4 pb-28 pt-5 md:pb-10">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </main>
    </div>
  );
}
