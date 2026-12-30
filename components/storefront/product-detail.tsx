"use client";

import { ShoppingCartPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SHOW } from "@/lib/features";
import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatPrice, isSoldOut, type Product } from "@/lib/products";
import { addToCart, setCartOpen, setCheckout } from "./cart";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { ProductCard } from "./product-card";
import { Quantity } from "./quantity";
import { Reveal } from "./reveal";

const text = {
  id: {
    home: "Beranda",
    products: "Produk",
    size: "Ukuran",
    buy: "Beli langsung via WhatsApp",
    add: "Tambah ke keranjang",
    quantity: "Jumlah",
    pickSize: "Pilih ukuran dulu, ya.",
    soldOut: "Stok habis.",
    // Info lipat: sama untuk semua produk, jadi jangan menyebut jenis barang tertentu.
    order: { title: "Pemesanan & pengiriman", body: "Pesanan dilakukan lewat WhatsApp. Tanyakan ongkos kirim dan estimasi sampai kepada kami." },
    sizeChart: "Tabel ukuran",
    more: "Kamu mungkin juga suka",
    all: "Semua produk",
  },
  en: {
    home: "Home",
    products: "Products",
    size: "Size",
    buy: "Buy now via WhatsApp",
    add: "Add to cart",
    quantity: "Quantity",
    pickSize: "Please choose a size first.",
    soldOut: "Sold out.",
    order: { title: "Ordering & delivery", body: "Orders are placed on WhatsApp. Ask us about shipping cost and delivery time." },
    sizeChart: "Size chart",
    more: "You might also like",
    all: "All products",
  },
};

export function ProductDetail({ product }: { product: Product }) {
  const lang = useLang();
  const t = text[lang];
  const name = product.name[lang];
  const { products } = useCatalog();
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [needSize, setNeedSize] = useState(false);
  const sizeField = useRef<HTMLFieldSetElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setActive(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
      // Halaman yang ditinggalkan tetap disimpan Next, tapi slidernya mulai lagi dari foto pertama.
      setActive(0);
    };
  }, [api]);

  const { images, sizes = [], facts = [], stock } = product;
  const soldOut = isSoldOut(product);

  /** Tandai kolom ukuran dan bawa ke layar kalau belum dipilih. */
  function missingSize() {
    if (sizes.length === 0 || size) return false;
    setNeedSize(true);
    sizeField.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return true;
  }

  function add() {
    if (missingSize()) return;
    addToCart(product.slug, size, qty);
    setQty(1);
    setCartOpen(true);
  }
  // Rekomendasi: kategori yang sama didahulukan, maksimal tiga.
  const related = products
    .filter((other) => other.slug !== product.slug)
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 3);

  return (
    <>
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
        <Breadcrumb>
          <BreadcrumbList className="text-sm sm:text-base">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />} className="text-black">{t.home}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {SHOW.productsPage && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href="/products" />} className="text-black">{t.products}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage className="text-neutral-500">{name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,764px)_1fr] lg:gap-20">
          <div className="flex flex-col-reverse gap-3 self-start sm:flex-row">
            <div className={`shrink-0 flex-wrap gap-2 sm:flex-col sm:flex-nowrap sm:gap-2.5 ${images.length > 1 ? "flex" : "hidden"}`}>
              {images.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => api?.scrollTo(index)}
                  aria-label={image.label[lang]}
                  aria-current={active === index}
                  className={`relative size-16 cursor-pointer overflow-hidden border bg-white sm:size-[84px] ${active === index ? "border-black/40" : "border-transparent"}`}
                >
                  <Image src={image.src} alt="" fill sizes="84px" className="object-contain p-1.5" />
                </button>
              ))}
            </div>
            <Carousel setApi={setApi} className="min-w-0 flex-1">
              <CarouselContent className="ml-0">
                {images.map((image, index) => (
                  <CarouselItem key={image.src} className="pl-0">
                    <div className="relative aspect-square overflow-hidden bg-white">
                      <Image
                        src={image.src}
                        alt={`${name}, ${image.label[lang]}`}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1024px) 670px, 100vw"
                        className="object-contain p-[2%]"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>

          <div>
            <h1 className="text-[28px] font-semibold">{name}</h1>
            <p className="mt-2 text-lg font-medium">{formatPrice(product.price)}</p>

            <div className="mt-8 border-t border-neutral-100 pt-6">
              {sizes.length > 0 && (
                // Daftar ukuran selalu tampil; jadi kolom wajib berbingkai merah kalau belum dipilih.
                <fieldset
                  ref={sizeField}
                  aria-describedby={needSize ? "size-error" : undefined}
                  className={`-mx-3 rounded-[12px] border px-3 pb-3 transition-colors ${needSize ? "border-red-500 bg-red-50" : "border-transparent"}`}
                >
                  <legend className="px-1 text-sm font-medium">{t.size}</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sizes.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          setSize(option);
                          setNeedSize(false);
                        }}
                        aria-pressed={size === option}
                        disabled={!stock[option]}
                        className={`h-11 min-w-12 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:border-neutral-100 disabled:text-neutral-300 disabled:line-through ${size === option ? "border-black bg-black text-white" : "border-neutral-200 bg-white hover:border-black"}`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {needSize && (
                    <p id="size-error" role="alert" className="mt-3 text-sm text-red-600">{t.pickSize}</p>
                  )}
                </fieldset>
              )}
              <div className="mt-6 flex items-center gap-4">
                <span className="text-sm font-medium">{t.quantity}</span>
                <Quantity value={qty} onChange={setQty} />
                {soldOut && <span className="text-sm text-red-600">{t.soldOut}</span>}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
              <Tooltip>
                <TooltipTrigger
                  onClick={add}
                  disabled={soldOut}
                  aria-label={t.add}
                  className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingCartPlus className="size-5" aria-hidden />
                </TooltipTrigger>
                <TooltipContent>{t.add}</TooltipContent>
              </Tooltip>
              <button
                type="button"
                disabled={soldOut}
                onClick={() => {
                  if (!missingSize()) setCheckout([{ slug: product.slug, size, qty }]);
                }}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-black px-6 text-sm font-semibold transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.buy}
              </button>
              </div>
              <ul className="mt-6 list-disc space-y-2 pl-5 text-base">
                {facts.map((fact, index) => (
                  <li key={index}>{fact[lang]}</li>
                ))}
              </ul>
            </div>

            <Accordion className="mt-6 border-y border-neutral-100">
              <AccordionItem value="order">
                <AccordionTrigger className="cursor-pointer py-3.5 text-base font-normal hover:no-underline">{t.order.title}</AccordionTrigger>
                <AccordionContent className="pb-4 text-neutral-600">{t.order.body}</AccordionContent>
              </AccordionItem>
              {product.sizeChart && (
                <AccordionItem value="size">
                  <AccordionTrigger className="cursor-pointer py-3.5 text-base font-normal hover:no-underline">{t.size}</AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <Image src={product.sizeChart} alt={`${t.sizeChart} ${name}`} width={1600} height={1600} sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full" />
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </div>
        </div>
      </div>

      <section className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-[28px] font-medium sm:text-4xl">{t.more}</h2>
          {SHOW.productsPage && <Link href="/products" className="shrink-0 text-sm font-medium underline underline-offset-8 sm:text-lg">{t.all}</Link>}
        </div>
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((other, index) => (
              <Reveal key={other.slug} delay={(index % 3) * 120}>
                <ProductCard product={other} sizes="(min-width: 1024px) 33vw, 100vw" />
              </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
