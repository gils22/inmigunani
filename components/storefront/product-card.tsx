"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice, isSoldOut, type Product } from "@/lib/products";
import { useLang } from "./language";

export function ProductCard({ product, sizes }: { product: Product; sizes: string }) {
  const lang = useLang();
  const name = product.name[lang];
  const [first, second] = product.images;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-[12px] bg-[#f4f4f4]">
        {/* Saat hover: foto berganti ke urutan kedua (kalau ada) sambil membesar. */}
        <Image
          src={first.src}
          alt={name}
          fill
          sizes={sizes}
          className={`object-contain p-[9%] transition-[opacity,scale] duration-500 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none ${second ? "group-hover:opacity-0 group-focus-visible:opacity-0" : ""}`}
        />
        {second && (
          <Image
            src={second.src}
            alt=""
            fill
            sizes={sizes}
            className="object-contain p-[9%] opacity-0 transition-[opacity,scale] duration-500 ease-out group-hover:scale-105 group-hover:opacity-100 group-focus-visible:scale-105 group-focus-visible:opacity-100 motion-reduce:transition-none"
          />
        )}
        {isSoldOut(product) && (
          <span className="absolute left-2 top-2 rounded-full bg-black px-2 py-0.5 text-[10px] font-semibold uppercase text-white sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs">{lang === "id" ? "Stok habis" : "Sold out"}</span>
        )}
        {/* Bar naik dari bawah kartu saat hover, seperti di referensi. */}
        <span className="absolute inset-x-0 bottom-0 flex h-[46px] translate-y-full items-center justify-center rounded-b-[8px] bg-black text-base uppercase text-white transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none">
          {lang === "id" ? "Lihat produk" : "View product"}
        </span>
      </div>
      <p className="mt-2 text-sm leading-snug sm:mt-3 sm:text-base">{name}</p>
      <p className="mt-1 text-sm font-bold">{formatPrice(product.price)}</p>
    </Link>
  );
}
