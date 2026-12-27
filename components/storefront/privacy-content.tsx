"use client";

import { photoFor } from "@/lib/content";
import { SHOW } from "@/lib/features";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { PageHero } from "./page-hero";

// Isinya mengikuti cara kerja web saat ini. Perbarui kalau cara menyimpan data berubah.
const text = {
  id: {
    title: "Privacy Policy",
    intro: "Data apa yang dipakai di web ini, dan untuk apa.",
    updated: "Terakhir diperbarui 27 Desember 2026",
    sections: [
      { title: "Saat memesan", body: "Nama, nomor telepon, dan alamat yang kamu isi dipakai untuk menyusun pesan WhatsApp. Web ini tidak mengirimnya ke server kami. Data itu baru sampai ke kami kalau kamu mengirim pesannya." },
      { title: "Tersimpan di perangkatmu", body: "Isi keranjang, pilihan bahasa, dan data pemesan disimpan di browser supaya tidak perlu diisi ulang. Menghapus data situs di browser akan menghapus semuanya." },
      { title: "Catatan pesanan", body: "Setelah pesanan diproses, kami mencatat nama, nomor telepon, alamat, barang, dan pembayaran untuk pengelolaan stok dan pembukuan. Data ini tidak kami jual." },
      { title: "Layanan pihak lain", body: `${SHOW.contactPage ? "Peta di halaman Kontak berasal dari Google Maps, dan pemesanan" : "Pemesanan"} memakai WhatsApp. Layanan pihak lain, begitu juga penyedia hosting kami, dapat mencatat data teknis sesuai kebijakan masing-masing. Web ini tidak memasang pelacak iklan atau analitik.` },
    ],
    contactTitle: "Hubungi kami",
    contact: "Untuk melihat, memperbaiki, atau menghapus data pesananmu, hubungi kami lewat",
    or: "atau",
  },
  en: {
    title: "Privacy Policy",
    intro: "What data this website uses, and why.",
    updated: "Last updated 27 December 2026",
    sections: [
      { title: "When you order", body: "The name, phone number, and address you enter are used to write your WhatsApp message. This website does not send them to our server. We only receive them if you send the message." },
      { title: "Stored on your device", body: "Your cart, language, and buyer details are saved in your browser so you don't have to type them again. Clearing the site data in your browser removes them." },
      { title: "Order records", body: "Once an order is processed, we record the name, phone number, address, items, and payment to manage stock and bookkeeping. We do not sell this data." },
      { title: "Other services", body: `${SHOW.contactPage ? "The map on the Contact page comes from Google Maps, and orders" : "Orders"} use WhatsApp. Other services, and our hosting provider, may log technical data under their own policies. This website has no advertising or analytics trackers.` },
    ],
    contactTitle: "Contact us",
    contact: "To see, correct, or delete your order data, reach us on",
    or: "or",
  },
};

export function PrivacyContent() {
  const { info, content } = useCatalog();
  const t = text[useLang()];

  return (
    <>
      <PageHero title={t.title} intro={t.intro} image={photoFor(content, "privacyPhoto")} />
      <div className="mx-auto max-w-[720px] px-4 py-16 leading-7 text-neutral-700 sm:px-6">
        <p className="text-sm text-neutral-500">{t.updated}</p>
        {t.sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-semibold text-black">{section.title}</h2>
            <p className="mt-2">{section.body}</p>
          </section>
        ))}
        <section className="mt-8">
          <h2 className="text-xl font-semibold text-black">{t.contactTitle}</h2>
          <p className="mt-2">
            {t.contact}{" "}
            <a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noreferrer" className="text-black underline">WhatsApp</a> {t.or}{" "}
            <a href={info.instagram} target="_blank" rel="noreferrer" className="text-black underline">Instagram</a>.
          </p>
        </section>
      </div>
    </>
  );
}
