"use client";

import Link from "next/link";
import { SHOW } from "@/lib/features";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";

const text = {
  id: { title: "Rilis Terbaru", subtitle: "Temukan merchandise terbaru dari in.migunani.", all: "Semua produk" },
  en: { title: "New Arrivals", subtitle: "Discover the latest merchandise from in.migunani.", all: "All products" },
};

export function ProductGrid() {
  const t = text[useLang()];
  const { products } = useCatalog();
  return (
    <section id="produk" className="scroll-mt-[72px] py-16 sm:py-24">
      <Reveal>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[28px] font-medium leading-tight sm:text-4xl">{t.title}</h2>
            <p className="mt-2 text-sm sm:text-base">{t.subtitle}</p>
          </div>
          {SHOW.productsPage && (
            <Link href="/products" className="group relative shrink-0 pb-1 text-sm font-medium sm:text-lg">
              {t.all}
              <span className="absolute bottom-0 right-0 h-px w-2/5 bg-black/40 transition-all duration-300 group-hover:w-full" />
            </Link>
          )}
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2">
        {products.slice(0, SHOW.productsPage ? 4 : undefined).map((product, index) => (
          <Reveal key={product.slug} delay={(index % 2) * 120}>
            <ProductCard product={product} sizes="(min-width: 640px) 50vw, 100vw" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
