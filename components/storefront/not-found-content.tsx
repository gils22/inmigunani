"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "./language";

const text = {
  id: { title: "Halaman tidak ditemukan", body: "Sepertinya kamu salah masuk gang. Balik ke beranda, yuk.", home: "Ke beranda" },
  en: { title: "Page not found", body: "Looks like you took the wrong alley. Let's head back home.", home: "Back home" },
};

export function NotFoundContent() {
  const t = text[useLang()];

  return (
    <section className="flex flex-col items-center px-4 py-16 text-center sm:py-20">
      <Image src="/foto/micky.png" alt="Maskot in.migunani membawa kopi" width={2314} height={2454} sizes="(min-width: 640px) 320px, 240px" preload className="h-auto w-[240px] origin-bottom animate-wiggle motion-reduce:animate-none sm:w-[320px]" />
      <p className="mt-10 text-6xl font-bold sm:text-8xl">404</p>
      <h1 className="mt-2 text-2xl font-medium sm:text-3xl">{t.title}</h1>
      <p className="mt-3 max-w-md text-sm text-neutral-600 sm:text-base">{t.body}</p>
      <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-black px-8 font-medium text-white transition-opacity hover:opacity-80">
        {t.home}
      </Link>
    </section>
  );
}
