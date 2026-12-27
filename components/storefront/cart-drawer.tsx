"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SHOW } from "@/lib/features";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatPrice } from "@/lib/products";
import { useCatalog } from "./catalog-context";
import { clearCart, removeFromCart, setCartOpen, setCheckout, setQty, useCart, useCartOpen } from "./cart";
import { useLang } from "./language";
import { Quantity } from "./quantity";

const text = {
  id: {
    title: "Keranjang",
    close: "Tutup keranjang",
    empty: "Keranjangmu masih kosong.",
    browse: "Lihat produk",
    size: "Ukuran",
    remove: "Hapus dari keranjang",
    total: "Total",
    note: "Belum termasuk ongkir jika dikirim.",
    order: "Pesan via WhatsApp",
    clear: "Kosongkan keranjang",
    clearHint: "Hapus semua barang",
  },
  en: {
    title: "Cart",
    close: "Close cart",
    empty: "Your cart is empty.",
    browse: "Browse products",
    size: "Size",
    remove: "Remove from cart",
    total: "Total",
    note: "Shipping not included if delivered.",
    order: "Order via WhatsApp",
    clear: "Clear cart",
    clearHint: "Remove all items",
  },
};

export function CartDrawer() {
  const lang = useLang();
  const t = text[lang];
  const open = useCartOpen();
  const { products } = useCatalog();
  const lines = useCart().flatMap((item) => {
    const product = products.find((candidate) => candidate.slug === item.slug);
    return product ? [{ ...item, product, subtotal: product.price * item.qty }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);

  return (
    <Dialog.Root open={open} onOpenChange={setCartOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-white text-black shadow-xl outline-none transition-transform duration-300 ease-out data-ending-style:translate-x-full data-starting-style:translate-x-full">
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-neutral-100 px-5">
            <Dialog.Title className="text-xl font-semibold">{t.title}</Dialog.Title>
            <Dialog.Close aria-label={t.close} className="-mr-2 cursor-pointer p-2">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>

          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 text-center">
              <p>{t.empty}</p>
              <Link href={SHOW.productsPage ? "/products" : "/#produk"} onClick={() => setCartOpen(false)} className="inline-flex min-h-12 items-center rounded-full bg-black px-8 font-medium text-white">
                {t.browse}
              </Link>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-5">
                {lines.map((line) => (
                  <li key={`${line.slug}-${line.size}`} className="flex gap-4 py-4">
                    <Link href={`/products/${line.slug}`} onClick={() => setCartOpen(false)} className="relative size-20 shrink-0 overflow-hidden rounded-[8px] bg-[#f4f4f4]">
                      <Image src={line.product.images[0].src} alt={line.product.name[lang]} fill sizes="80px" className="object-contain p-1.5" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{line.product.name[lang]}</p>
                      {line.size && <p className="mt-0.5 text-sm text-neutral-500">{t.size} {line.size}</p>}
                      <p className="mt-0.5 text-sm font-bold">{formatPrice(line.subtotal)}</p>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <Quantity value={line.qty} onChange={(qty) => setQty(line.slug, line.size, qty)} />
                        <Tooltip>
                          <TooltipTrigger
                            type="button"
                            onClick={() => removeFromCart(line.slug, line.size)}
                            aria-label={`${t.remove}: ${line.product.name[lang]}${line.size ? ` ${line.size}` : ""}`}
                            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 aria-hidden="true" className="size-[18px]" />
                          </TooltipTrigger>
                          <TooltipContent>{t.remove}</TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="shrink-0 border-t border-neutral-100 p-5">
                <div className="flex justify-between text-lg font-semibold">
                  <span>{t.total}</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">{t.note}</p>
                <button type="button" onClick={() => setCheckout(lines.map(({ slug, size, qty }) => ({ slug, size, qty })))} className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-black font-semibold text-white transition-opacity hover:opacity-80">
                  {t.order}
                </button>
                <div className="mt-3 flex justify-center">
                  <Tooltip>
                    <TooltipTrigger type="button" onClick={clearCart} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-sm text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600">
                      <Trash2 aria-hidden="true" className="size-4" />
                      {t.clear}
                    </TooltipTrigger>
                    <TooltipContent>{t.clearHint}</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
