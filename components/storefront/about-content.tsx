"use client";

import Image from "next/image";
import Link from "next/link";
import { photoFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { PageHero } from "./page-hero";
import { Reveal } from "./reveal";

// TODO: disusun dari liputan media; konfirmasi ke pemilik.
const text = {
  id: {
    title: "Ngopi tenang di tengah kampung",
    intro: "Kedai kopi kecil di Pakualaman, Yogyakarta.",
    quote: "Kedai kecil, di dalam gang, di tengah rumah warga.",
    who: "Siapa kami?",
    paragraphs: [
      "in.migunani adalah kedai kopi di Purwokinanti, Pakualaman. Letaknya masuk gang di tengah perumahan warga, dengan suasana yang hangat dan tenang untuk ngobrol bersama teman.",
      "Kopi kami berbasis espresso, dengan biji kopi yang berganti setiap minggu. Selain ngopi di kedai, kamu juga bisa membawa pulang merchandise in.migunani.",
    ],
    marquee: ["Espresso Based Serve Only", "IN.MIGUNANI"],
    gallery: "Lihat lebih dekat",
    instagram: "Lihat di Instagram",
  },
  en: {
    title: "Quiet coffee in the neighborhood",
    intro: "A small coffee shop in Pakualaman, Yogyakarta.",
    quote: "A small shop, down an alley, among neighborhood homes.",
    who: "Who we are",
    paragraphs: [
      "in.migunani is a coffee shop in Purwokinanti, Pakualaman. It sits down an alley among neighborhood homes, a warm and quiet place to sit and talk with friends.",
      "Our coffee is espresso based, with beans that change every week. Besides coffee at the shop, you can take home in.migunani merchandise.",
    ],
    marquee: ["Espresso Based Serve Only", "IN.MIGUNANI"],
    gallery: "Take a closer look",
    instagram: "See it on Instagram",
  },
};

// Foto halaman ini bisa diganti admin di Kelola toko > Foto & teks.
const gallery = ["gallery1", "gallery2", "gallery3"] as const;

export function AboutContent() {
  const t = text[useLang()];
  const { content, info } = useCatalog();

  return (
    <>
      <PageHero title={t.title} intro={t.intro} image={photoFor(content, "aboutPhoto")} />

      <div className="bg-[#f4f4f4]">
        <Reveal>
          <section className="px-5 py-20 text-center">
            <Image src={photoFor(content, "logo")} alt="in.migunani" width={160} height={54} className="mx-auto h-auto max-h-24 w-[160px] object-contain" />
            <p className="mx-auto mt-8 max-w-[860px] text-2xl font-medium leading-snug sm:text-[34px]">{t.quote}</p>
          </section>
        </Reveal>

        <Reveal>
          <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:gap-[120px]">
            <div className="relative aspect-square overflow-hidden rounded-[12px] bg-[#c9c2b8]">
              <Image src={photoFor(content, "placePhoto")} alt="Kedai in.migunani" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-[28px] font-semibold">{t.who}</h2>
              {t.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-6 text-base leading-7 text-neutral-600 sm:text-lg">{paragraph}</p>
              ))}
              <div className="relative mt-8 min-h-[240px] flex-1 overflow-hidden rounded-[12px] bg-[#e4e0da]">
                <Image src={photoFor(content, "coffeePhoto")} alt="Kopi in.migunani" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              </div>
            </div>
          </section>
        </Reveal>

        {/* Teks berjalan: dua salinan identik digeser setengah lebar agar menyambung. */}
        <Link href="/contact" aria-label={t.marquee.join(", ")} className="block overflow-hidden bg-[#d4b8a8] py-4">
          <div aria-hidden="true" className="flex w-max animate-marquee motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex">
                {Array.from({ length: 4 }, (_, index) => (
                  <span key={index} className="flex gap-20 whitespace-nowrap pr-20 text-lg font-medium">
                    {t.marquee.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                    <span>✧</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Link>

        <Reveal>
          <section className="mx-auto w-full max-w-[1440px] px-4 py-20 text-center sm:px-6">
            <h2 className="text-[28px] font-semibold">{t.gallery}</h2>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:gap-6">
              {gallery.map((slot) => (
                // Di ponsel foto pertama selebar layar, dua lainnya berdampingan.
                <div key={slot} className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-[#e4e0da] first:col-span-2 first:aspect-[8/5] sm:first:col-span-1 sm:first:aspect-[4/5]">
                  <Image src={photoFor(content, slot)} alt="Suasana in.migunani" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
            <a href={info.instagram} target="_blank" rel="noreferrer" className="mt-10 inline-flex min-h-12 items-center rounded-full bg-black px-8 font-medium text-white transition-opacity hover:opacity-80">
              {t.instagram}
            </a>
          </section>
        </Reveal>
      </div>
    </>
  );
}
