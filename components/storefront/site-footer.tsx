"use client";

import Link from "next/link";
import { isShown } from "@/lib/features";
import { useCatalog } from "./catalog-context";
import { FooterWordmark } from "./footer-wordmark";
import { useLang } from "./language";
import { Reveal } from "./reveal";
import { toTop } from "./to-top";

const links = [
  { key: "home" as const, href: "/" },
  { key: "products" as const, href: "/products" },
  { key: "about" as const, href: "/about" },
].filter((item) => isShown(item.href));

const text = {
  id: {
    navigation: "Navigasi",
    home: "Beranda",
    products: "Produk",
    about: "Tentang",
    connect: "Terhubung",
    visit: "Kunjungi kami",
    tagline: "Kopi dan merchandise dari Pakualaman, Yogyakarta.",
  },
  en: {
    navigation: "Navigation",
    home: "Home",
    products: "Products",
    about: "About",
    connect: "Connect",
    visit: "Visit us",
    tagline: "Coffee and merchandise from Pakualaman, Yogyakarta.",
  },
};

const heading = "text-xl font-bold";
const link = "transition-opacity hover:opacity-60";

export function SiteFooter() {
  const { info } = useCatalog();
  const t = text[useLang()];

  return (
    <footer className="overflow-hidden bg-black px-4 pb-8 pt-16 text-[#f4efe9] sm:px-6 sm:pt-24">
      <div className="mx-auto w-full max-w-[1392px]">
        <Reveal>
          <div className="grid gap-10 text-center sm:grid-cols-3 sm:text-left lg:grid-cols-[1fr_1fr_1.4fr_1.6fr]">
            <nav aria-label={t.navigation}>
              <h2 className={heading}>{t.navigation}</h2>
              <ul className="mt-4 space-y-3">
                {links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={item.href === "/" ? toTop : undefined} className={link}>{t[item.key]}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className={heading}>{t.connect}</h2>
              <p className="mt-4">
                <a href={info.instagram} target="_blank" rel="noreferrer" className={link}>Instagram</a>
              </p>
            </div>
            <div>
              <h2 className={heading}>{t.visit}</h2>
              <address className="mt-4 space-y-3 not-italic">
                <p>
                  <a href={info.mapsUrl} target="_blank" rel="noreferrer" className={link}>{info.address}</a>
                </p>
                {info.hours && <p className="whitespace-pre-line">{info.hours}</p>}
              </address>
            </div>
            <p className="text-lg leading-7 sm:col-span-3 lg:col-span-1 lg:max-w-xs lg:justify-self-end lg:text-right">{t.tagline}</p>
          </div>
        </Reveal>
        <FooterWordmark />
        <div className="flex flex-col-reverse items-center gap-3 text-sm text-[#f4efe9]/70 sm:flex-row sm:justify-between">
          <p>© 2026 in.migunani</p>
          <p className="flex gap-3">
            <Link href="/privacy" className={link}>Privacy Policy</Link>
            <span aria-hidden="true">·</span>
            {/* prefetch={false}: alamat ini sengaja tidak ada, supaya tampil halaman 404. */}
            <Link href="/404" prefetch={false} className={link}>404 Not Found</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
