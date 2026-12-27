"use client";

import { SHOW } from "@/lib/features";
import { photoFor, textFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import Image from "next/image";
import Link from "next/link";

// Kalau admin mengunggah foto banner, foto itu menggantikan dua gambar kaos.
const text = {
  id: {
    cta: "Lihat koleksi",
    tagline: "IN.MIGUNANI",
    white: "Kaos in.migunani putih",
    black: "Kaos in.migunani hitam",
  },
  en: {
    cta: "View collection",
    tagline: "IN.MIGUNANI",
    white: "White in.migunani t-shirt",
    black: "Black in.migunani t-shirt",
  },
};

export function Hero() {
  const lang = useLang();
  const t = text[lang];
  const { content } = useCatalog();
  const photo = photoFor(content, "heroPhoto");
  return (
    <section className="relative isolate flex h-[calc(100svh-96px)] max-h-[820px] min-h-[560px] flex-col justify-between overflow-hidden rounded-[12px] bg-[#a1988c] p-6 sm:p-10">
      {photo ? (
        <div className="absolute inset-0 -z-10">
          <Image src={photo} alt="" fill priority sizes="(min-width: 1440px) 1392px, 100vw" className="object-cover" />
          {/* Gradasi supaya judul dan tombol putih tetap terbaca. */}
          <span className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/50" />
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 top-[30%] -z-10 flex items-end justify-center pb-20 sm:top-[22%] sm:pb-0 lg:justify-end lg:pr-[6%]">
          <Image
            src="/products/02-putih/putih-depan.png"
            alt={t.white}
            width={1135}
            height={1386}
            priority
            sizes="(min-width: 1024px) 40vw, 60vw"
            className="h-auto max-h-full w-[60%] object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.18)] lg:w-[40%]"
          />
          <Image
            src="/products/01-hitam/hitam-depan.png"
            alt={t.black}
            width={1135}
            height={1386}
            priority
            sizes="(min-width: 1024px) 36vw, 55vw"
            className="-ml-[14%] h-auto max-h-[90%] w-[54%] object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.25)] lg:-ml-[9%] lg:w-[36%]"
          />
        </div>
      )}

      <h1 className="animate-in fade-in slide-in-from-bottom-6 duration-700 motion-reduce:animate-none max-w-[900px] text-[34px] font-bold uppercase leading-[1.1] text-white sm:text-[54px]">
        {textFor(content, "heroTitle", lang)}
      </h1>

      <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 motion-reduce:animate-none flex items-center gap-4">
        {SHOW.productsPage && (
          <Link href="/products" className="inline-flex min-h-12 items-center rounded-full bg-white px-8 text-base font-medium text-black transition-colors hover:bg-black hover:text-white">
            {t.cta}
          </Link>
        )}
        <span className="hidden text-base font-semibold text-white sm:inline">{t.tagline}</span>
      </div>
    </section>
  );
}
