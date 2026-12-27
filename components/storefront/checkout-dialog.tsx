"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Textarea } from "@/components/ui/textarea";
import { textFor } from "@/lib/content";
import { formatPrice, whatsappLink } from "@/lib/products";
import { setCheckout, useCheckout } from "./cart";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";

const text = {
  id: {
    title: "Data pemesan",
    intro: "Isi data berikut, lalu pesananmu diteruskan ke WhatsApp.",
    close: "Tutup",
    name: "Nama",
    namePlaceholder: "Nama lengkap",
    phone: "Nomor telepon",
    phoneHint: "8–18 angka, contoh 0812 3456 7890",
    address: "Alamat",
    addressPlaceholder: "Jalan, nomor rumah, kecamatan, kota, kode pos",
    total: "Total",
    submit: "Lanjut ke WhatsApp",
    buyer: "Data pemesan:",
    stock: "Stok barang tidak cukup. Kurangi jumlahnya atau pilih ukuran lain.",
  },
  en: {
    title: "Your details",
    intro: "Fill in your details, then your order continues to WhatsApp.",
    close: "Close",
    name: "Name",
    namePlaceholder: "Full name",
    phone: "Phone number",
    phoneHint: "8–18 digits, e.g. 0812 3456 7890",
    address: "Address",
    addressPlaceholder: "Street, house number, district, city, postal code",
    total: "Total",
    submit: "Continue to WhatsApp",
    buyer: "My details:",
    stock: "Not enough stock. Reduce the quantity or choose another size.",
  },
};

const KEY = "buyer";
const field = "mt-1.5 w-full rounded-[10px] border border-neutral-200 bg-white px-3 text-base outline-none focus-visible:border-black";

type Buyer = { name: string; phone: string; address: string };

/** Data terakhir diingat di browser pembeli supaya tidak perlu mengetik ulang. */
function readBuyer(): Partial<Buyer> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function Form() {
  const lang = useLang();
  const t = text[lang];
  const { products, info, content } = useCatalog();
  const [error, setError] = useState("");
  const lines = (useCheckout() ?? []).flatMap((item) => {
    const product = products.find((candidate) => candidate.slug === item.slug);
    return product ? [{ ...item, product, subtotal: product.price * item.qty }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  const saved = readBuyer();

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: keyof Buyer) => String(data.get(key) ?? "").trim();
    const buyer: Buyer = { name: value("name"), phone: value("phone"), address: value("address") };
    try {
      localStorage.setItem(KEY, JSON.stringify(buyer));
    } catch {
      // Penyimpanan diblokir: pesanan tetap bisa dikirim.
    }
    if (lines.some((line) => line.qty > (line.product.stock[line.size] ?? 0))) {
      setError(t.stock);
      return;
    }
    const message = [
      textFor(content, "chatGreeting", lang),
      ...lines.map((line, index) => `${index + 1}. ${line.product.name[lang]}${line.size ? ` (${line.size})` : ""} x${line.qty} = ${formatPrice(line.subtotal)}`),
      `${t.total}: ${formatPrice(total)}`,
      textFor(content, "chatNote", lang),
      "",
      t.buyer,
      `${t.name}: ${buyer.name}`,
      `${t.phone}: ${buyer.phone}`,
      `${t.address}: ${buyer.address}`,
    ].join("\n");
    const url = whatsappLink(info.whatsapp, message);
    window.open(url, "_blank", "noopener,noreferrer");
    setCheckout(null);
  }

  return (
    <form onSubmit={send} className="px-5 pb-5">
      <label className="block text-sm">
        {t.name}
        {/* pattern: tolak isian yang hanya spasi. */}
        <input name="name" required pattern=".*\S.*" autoComplete="name" defaultValue={saved.name} placeholder={t.namePlaceholder} className={`${field} h-11`} />
      </label>
      <label className="mt-4 block text-sm">
        {t.phone}
        <input name="phone" type="tel" inputMode="tel" required pattern="[0-9+\- ]{8,18}" title={t.phoneHint} autoComplete="tel" defaultValue={saved.phone} placeholder="0812 3456 7890" className={`${field} h-11`} />
      </label>
      <label className="mt-4 block text-sm">
        {t.address}
        <Textarea name="address" required minLength={10} autoComplete="street-address" defaultValue={saved.address} placeholder={t.addressPlaceholder} className={`${field} min-h-24 py-2.5 md:text-base`} />
      </label>
      <div className="mt-5 flex justify-between border-t border-neutral-100 pt-4 font-semibold">
        <span>{t.total}</span>
        <span>{formatPrice(total)}</span>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <button type="submit" className="mt-4 h-11 w-full cursor-pointer rounded-full bg-black text-sm font-semibold text-white transition-opacity hover:opacity-80">
        {t.submit}
      </button>
    </form>
  );
}

export function CheckoutDialog() {
  const t = text[useLang()];
  const open = useCheckout() !== null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setCheckout(null);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[16px] bg-white text-black shadow-xl outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-3 p-5 pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold">{t.title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-neutral-500">{t.intro}</Dialog.Description>
            </div>
            <Dialog.Close aria-label={t.close} className="-mr-2 -mt-1 cursor-pointer p-2">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <Form />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
