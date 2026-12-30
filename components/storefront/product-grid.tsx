"use client";

import Link from "next/link";
import { textFor } from "@/lib/content";
import { SHOW } from "@/lib/features";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";

const text = {
  id: { all: "Semua produk" },
  en: { all: "All products" },
};

export function ProductGrid() {
  const lang = useLang();
  const t = text[lang];
  const { products, content } = useCatalog();
  const title = textFor(content, "newTitle", lang);
  const subtitle = textFor(content, "newSubtitle", lang);
  return (
    <section id="produk" className="scroll-mt-[72px] py-16 sm:py-24">
      {(title || subtitle || SHOW.productsPage) && (
        <Reveal>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              {title && <h2 className="text-[28px] font-medium leading-tight sm:text-4xl">{title}</h2>}
              {subtitle && <p className="mt-2 text-sm sm:text-base">{subtitle}</p>}
            </div>
            {SHOW.productsPage && (
              <Link href="/products" className="group relative ml-auto shrink-0 pb-1 text-sm font-medium sm:text-lg">
                {t.all}
                <span className="absolute bottom-0 right-0 h-px w-2/5 bg-black/40 transition-all duration-300 group-hover:w-full" />
              </Link>
            )}
          </div>
        </Reveal>
      )}

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8">
        {products.slice(0, SHOW.productsPage ? 4 : undefined).map((product, index) => (
          <Reveal key={product.slug} delay={(index % 2) * 120}>
            <ProductCard product={product} sizes="50vw" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
