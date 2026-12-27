"use client";

import Image from "next/image";
import { photoFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";

/** Tangkapan layar profil Instagram di dalam bingkai ponsel. Gambarnya bisa diganti admin. */
export function InstagramPhone() {
  const { info, content } = useCatalog();

  return (
    <a
      href={info.instagram}
      target="_blank"
      rel="noreferrer"
      aria-label={`Instagram ${info.instagramHandle}`}
      className="mx-auto block w-full max-w-[300px] rounded-[44px] bg-neutral-900 p-[10px] shadow-2xl transition-transform duration-500 hover:-translate-y-2 motion-reduce:transition-none"
    >
      <div className="overflow-hidden rounded-[36px] bg-white pt-3">
        {/* Rata bawah: status bar (jam, sinyal, baterai) di atas tangkapan layar ikut terpotong. */}
        <div className="relative aspect-[739/1520]">
          <Image src={photoFor(content, "instagramPhoto")} alt="" fill sizes="280px" className="object-cover object-bottom" />
        </div>
      </div>
    </a>
  );
}
