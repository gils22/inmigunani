"use client";

import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { photoFor } from "@/lib/content";
import { isShown } from "@/lib/features";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { setCartOpen, useCart } from "./cart";
import { useCatalog } from "./catalog-context";
import { toTop } from "./to-top";
import { setLang, useLang } from "./language";

const links = [
  { key: "home" as const, href: "/" },
  { key: "about" as const, href: "/about" },
  { key: "contact" as const, href: "/contact" },
].filter((link) => isShown(link.href));
// Kalau tinggal Beranda, menu disembunyikan dan logo pindah ke kiri (logo sudah menuju beranda).
const hasMenu = links.length > 1;

const text = {
  id: { home: "Beranda", about: "Tentang", contact: "Kontak", open: "Buka menu", close: "Tutup menu", cart: "Buka keranjang", cartHint: "Keranjang", switch: "Ganti ke bahasa Inggris" },
  en: { home: "Home", about: "About", contact: "Contact", open: "Open menu", close: "Close menu", cart: "Open cart", cartHint: "Cart", switch: "Switch to Indonesian" },
};

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function SiteHeader() {
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false);
  const lang = useLang();
  const t = text[lang];
  const [open, setOpen] = useState(false);
  const { products, content } = useCatalog();
  const count = useCart().reduce((sum, item) => (products.some((product) => product.slug === item.slug) ? sum + item.qty : sum), 0);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background-color,backdrop-filter] duration-300 ${
        open ? "bg-white" : scrolled ? "bg-white/50 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className={`mx-auto h-[72px] w-full max-w-[1440px] items-center gap-2 px-4 sm:gap-3 sm:px-6 ${hasMenu ? "grid grid-cols-[1fr_auto_1fr]" : "flex justify-between"}`}>
          {hasMenu && (
            <>
              {/* Ponsel: tombol menu. Layar md ke atas: tautan berjajar. */}
              <CollapsibleTrigger aria-label={open ? t.close : t.open} className="relative -ml-2 size-10 cursor-pointer justify-self-start md:hidden">
                <span className={`absolute left-2 h-0.5 w-6 bg-black transition-all duration-300 ${open ? "top-[19px] rotate-45" : "top-[14px]"}`} />
                <span className={`absolute left-2 h-0.5 w-6 bg-black transition-all duration-300 ${open ? "top-[19px] -rotate-45" : "top-[24px]"}`} />
              </CollapsibleTrigger>
              <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
                {links.map((link) => (
                  <Link key={link.href} href={link.href} className="group block h-[22px] overflow-hidden text-base font-medium leading-[22px] text-black">
                    {/* Teks bergulir saat hover: salinan kedua naik dari bawah. */}
                    <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
                      <span className="block">{t[link.key]}</span>
                      <span aria-hidden="true" className="block">{t[link.key]}</span>
                    </span>
                  </Link>
                ))}
              </nav>
            </>
          )}

          <Link href="/" onClick={(event) => { setOpen(false); toTop(event); }} className="justify-self-center">
            <Image src={photoFor(content, "logo")} alt="in.migunani, beranda" width={160} height={54} priority className="h-auto max-h-12 w-[96px] object-contain sm:w-[132px]" />
          </Link>

          <div className="flex items-center gap-1 justify-self-end sm:gap-3">
            {/* Di ponsel cukup satu tombol bahasa supaya ikon keranjang muat. */}
            <button type="button" onClick={() => setLang(lang === "id" ? "en" : "id")} aria-label={t.switch} className="size-8 cursor-pointer rounded-full bg-[#f4f4f4] text-xs font-semibold uppercase sm:hidden">
              {lang}
            </button>
            <div role="group" aria-label="Bahasa / Language" className="hidden rounded-full bg-[#f4f4f4] p-1 sm:flex">
              {(["id", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold uppercase transition-colors sm:px-3 ${lang === code ? "bg-black text-white" : "text-neutral-500 hover:text-black"}`}
                >
                  {code}
                </button>
              ))}
            </div>
            <Tooltip>
              <TooltipTrigger type="button" onClick={() => setCartOpen(true)} aria-label={`${t.cart} (${count})`} className="relative -mr-1.5 flex size-10 cursor-pointer items-center justify-center transition-opacity hover:opacity-60">
                <ShoppingBag aria-hidden="true" className="size-[22px]" strokeWidth={1.8} />
                {count > 0 && (
                  <span className="absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </TooltipTrigger>
              <TooltipContent side="bottom">{t.cartHint}</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {hasMenu && (
          <CollapsibleContent className="absolute inset-x-0 top-full h-(--collapsible-panel-height) overflow-hidden bg-white shadow-[0_6px_10px_-4px_rgba(0,0,0,0.15)] transition-[height] duration-300 data-ending-style:h-0 data-starting-style:h-0 md:hidden">
            <nav aria-label="Menu" className="flex flex-col items-center py-2">
              {links.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="w-full py-3 text-center text-base">
                  {t[link.key]}
                </Link>
              ))}
            </nav>
          </CollapsibleContent>
        )}
      </Collapsible>
    </header>
  );
}
