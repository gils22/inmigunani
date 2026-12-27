"use client";

import Image from "next/image";
import Link from "next/link";
import { photoFor, textFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";

// Foto tiap kotak bisa diganti admin di Kelola toko > Banner beranda.
import { Reveal } from "./reveal";

const tiles = [
  { key: "place" as const, slot: "placePhoto" as const, position: "object-[65%_center]", href: "", area: "aspect-[15/16] sm:row-span-2 sm:aspect-auto" },
  { key: "coffee" as const, slot: "coffeePhoto" as const, position: "object-center", href: "", area: "aspect-[5/4] sm:aspect-[17/10]" },
  { key: "merch" as const, slot: "merchPhoto" as const, position: "object-center", href: "/products", area: "aspect-[9/8] sm:aspect-[17/10]" },
];

const text = {
  id: {
    place: "Kedai",
    coffee: "Kopi",
    merch: "Merchandise",
    soon: "Foto menyusul",
  },
  en: {
    place: "The shop",
    coffee: "Coffee",
    merch: "Merchandise",
    soon: "Photo coming soon",
  },
};

export function Collections() {
  const lang = useLang();
  const t = text[lang];
  const { content: saved } = useCatalog();

  return (
    <section className="py-16 sm:py-24">
      <Reveal>
        <div className="mb-8 text-center">
          <h2 className="text-[28px] font-medium sm:text-4xl">{textFor(saved, "collectionsTitle", lang)}</h2>
          <p className="mt-2 text-sm sm:text-base">{textFor(saved, "collectionsSubtitle", lang)}</p>
        </div>
      </Reveal>
      <Reveal>
        <div className="grid gap-5 sm:grid-cols-2">
          {tiles.map((item) => {
            const tile = { ...item, photo: photoFor(saved, item.slot) };
            const className = `group relative block overflow-hidden rounded-[12px] bg-[#f4f4f4] ${tile.area}`;
            const content = (
              <>
                {tile.photo ? (
                  <>
                  <Image
                    src={tile.photo}
                    alt={`in.migunani, ${t[tile.key]}`}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-105 ${tile.position}`}
                  />
                    {/* Gradasi tipis supaya judul putih terbaca di atas foto terang. */}
                    <span className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/55 to-transparent" />
                  </>
                ) : tile.key === "merch" ? (
                  <Image
                    src="/products/01-hitam/hitam-depan.png"
                    alt=""
                    width={1135}
                    height={1386}
                    sizes="(min-width: 640px) 25vw, 50vw"
                    className="absolute bottom-0 right-[6%] h-[82%] w-auto transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-sm text-neutral-400">{t.soon}</span>
                )}
                {/* Label putih di atas foto agar tetap terbaca. */}
                <h3 className={`absolute left-6 top-6 text-2xl font-medium sm:text-[34px] ${tile.photo ? "text-white drop-shadow-md" : "text-black"}`}>
                  {t[tile.key]}
                </h3>
              </>
            );

            return tile.href ? (
              <Link key={tile.key} href={tile.href} className={className}>
                {content}
              </Link>
            ) : (
              <div key={tile.key} className={className}>
                {content}
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
