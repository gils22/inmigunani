"use client";

import Image from "next/image";
import { photoFor, textFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { Reveal } from "./reveal";

const text = {
  id: {
    cta: "Ikuti kami",
    photo: "Suasana kedai kopi",
  },
  en: {
    cta: "Follow us",
    photo: "Inside a coffee shop",
  },
};

export function ContactBanner() {
  const { info, content } = useCatalog();
  const lang = useLang();
  const t = text[lang];

  return (
    <Reveal>
      <section className="grid overflow-hidden rounded-[12px] bg-[#f4f4f4] md:min-h-[480px] md:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-12 sm:px-[62px]">
          <h2 className="max-w-[460px] text-[28px] font-medium leading-tight sm:text-[34px]">{textFor(content, "socialTitle", lang)}</h2>
          <p className="mt-4 text-sm sm:text-base">{textFor(content, "socialBody", lang)}</p>
          {/* Susunan "kolom + tombol" mengikuti kotak newsletter di referensi. */}
          <div className="mt-6 flex max-w-[460px] flex-wrap gap-3 sm:flex-nowrap sm:gap-5">
            <span className="flex h-10 min-w-0 flex-1 items-center rounded-[8px] bg-[#e9e9e9] px-3 text-base">{info.instagramHandle}</span>
            <a
              href={info.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 shrink-0 items-center rounded-[8px] bg-black px-6 text-sm font-medium text-white transition-opacity hover:opacity-80"
            >
              {t.cta}
            </a>
          </div>
        </div>
        <div className="relative min-h-[300px]">
          <Image src={photoFor(content, "socialPhoto")} alt={t.photo} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
    </Reveal>
  );
}
