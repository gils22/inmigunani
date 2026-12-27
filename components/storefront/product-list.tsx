"use client";

import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { photoFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { PageHero } from "./page-hero";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";

const text = {
  id: {
    heading: "Merchandise",
    intro: "Barang-barang dari kedai in.migunani.",
    title: "Semua Produk",
    subtitle: "Lihat seluruh merchandise in.migunani.",
    filter: "Kategori",
    all: "Semua",
  },
  en: {
    heading: "Merchandise",
    intro: "Goods from the in.migunani coffee shop.",
    title: "All Products",
    subtitle: "Browse all in.migunani merchandise.",
    filter: "Category",
    all: "All",
  },
};

export function ProductList() {
  const lang = useLang();
  const t = text[lang];
  const [category, setCategory] = useState("all");
  const { products, categories, content } = useCatalog();
  // Hanya kategori yang punya produk yang muncul di filter.
  const used = Object.keys(categories).filter((key) => products.some((product) => product.category === key));
  const items = [{ value: "all", label: t.all }, ...used.map((key) => ({ value: key, label: categories[key][lang] }))];
  const visible = products.filter((product) => category === "all" || product.category === category);

  return (
    <>
      <PageHero title={t.heading} intro={t.intro} image={photoFor(content, "productsPhoto")} imageClassName="object-[center_80%]" />

      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[314px_1fr] lg:pb-20">
        <aside className="self-start lg:sticky lg:top-[104px]">
          <h2 className="text-[28px] font-semibold">{t.title}</h2>
          <p className="mt-2 text-sm leading-6 sm:text-base">{t.subtitle}</p>
          <p id="filter-label" className="mb-2 mt-8 text-xs font-semibold text-neutral-500">{t.filter}</p>
          <Select items={items} value={category} onValueChange={(value) => setCategory(value ?? "all")}>
            <SelectTrigger aria-labelledby="filter-label" className="w-full cursor-pointer rounded-[10px] bg-[#f4f4f4] px-3 data-[size=default]:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value} className="py-2">
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </aside>

        <div className="grid content-start gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product, index) => (
            <Reveal key={product.slug} delay={(index % 3) * 120}>
              <ProductCard product={product} sizes="(min-width: 1280px) 340px, (min-width: 640px) 50vw, 100vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
