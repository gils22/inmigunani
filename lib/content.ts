// Teks dan foto toko yang bisa diganti admin. Yang tidak diisi memakai bawaan di sini.

export type Content = Record<string, string>;

type TextField = { key: string; label: string; id: string; en: string; long?: boolean };

export const textSections = {
  chat: {
    title: "Kalimat pesan WhatsApp",
    fields: [
      { key: "chatGreeting", label: "Kalimat pembuka", id: "Halo in.migunani, saya ingin memesan:", en: "Hi in.migunani, I would like to order:" },
      { key: "chatNote", label: "Catatan di bawah total", id: "Belum termasuk ongkir jika dikirim.", en: "Shipping not included if delivered.", long: true },
    ],
  },
  hero: {
    title: "Banner utama",
    fields: [{ key: "heroTitle", label: "Judul", id: "Cerita yang dipakai setiap hari", en: "Stories you wear every day" }],
  },
  newArrivals: {
    title: "Rilis terbaru",
    // Tanpa teks bawaan: yang dikosongkan tidak ditampilkan.
    fields: [
      { key: "newTitle", label: "Judul", id: "", en: "" },
      { key: "newSubtitle", label: "Keterangan", id: "", en: "", long: true },
    ],
  },
  footer: {
    title: "Teks footer",
    // Tanpa teks bawaan: yang dikosongkan tidak ditampilkan.
    fields: [{ key: "footerTagline", label: "Teks di footer", id: "", en: "", long: true }],
  },
  story: {
    title: "Cerita kedai",
    fields: [
      { key: "storyEyebrow", label: "Teks kecil di atas", id: "Tentang in.migunani", en: "About in.migunani" },
      { key: "storyTitle", label: "Judul", id: "Kedai kopi kecil di dalam gang Yogyakarta.", en: "A small coffee shop down an alley in Yogyakarta." },
      {
        key: "storyBody",
        label: "Isi",
        id: "in.migunani adalah kedai kopi di Purwokinanti, Pakualaman. Tempat yang hangat dan tenang untuk menikmati kopi dan ngobrol bersama teman.",
        en: "in.migunani is a coffee shop in Purwokinanti, Pakualaman. A warm and quiet place to enjoy coffee and talk with friends.",
        long: true,
      },
    ],
  },
  collections: {
    title: "Bagian koleksi",
    fields: [
      { key: "collectionsTitle", label: "Judul", id: "Jelajahi IN.MIGUNANI", en: "Explore IN.MIGUNANI" },
      { key: "collectionsSubtitle", label: "Keterangan", id: "Kedai, kopi, dan merchandise.", en: "The shop, the coffee, and the merchandise." },
    ],
  },
  social: {
    title: "Banner Instagram",
    fields: [
      { key: "socialTitle", label: "Judul", id: "Ikuti cerita in.migunani di Instagram.", en: "Follow in.migunani on Instagram." },
      { key: "socialBody", label: "Isi", id: "Kabar kedai, kopi, dan merchandise terbaru.", en: "News about the shop, the coffee, and new merchandise.", long: true },
    ],
  },
} satisfies Record<string, { title: string; fields: TextField[] }>;

export type Section = keyof typeof textSections;

export const photoSlots = {
  logo: { label: "Logo", fallback: "/logo.png", empty: "" },
  heroPhoto: { label: "Foto banner utama", fallback: "", empty: "Sekarang memakai gambar dua kaos." },
  placePhoto: { label: "Koleksi: Kedai", fallback: "/foto/kedai.jpg", empty: "" },
  coffeePhoto: { label: "Koleksi: Kopi", fallback: "/foto/kopi.jpg", empty: "" },
  merchPhoto: { label: "Koleksi: Merchandise", fallback: "", empty: "Sekarang memakai gambar kaos." },
  socialPhoto: { label: "Foto banner Instagram", fallback: "/foto/sosmed.jpg", empty: "" },
  aboutPhoto: { label: "Banner halaman Tentang", fallback: "/foto/tentang.jpg", empty: "" },
  contactPhoto: { label: "Banner halaman Kontak", fallback: "/foto/kontak.jpg", empty: "" },
  productsPhoto: { label: "Banner halaman Produk", fallback: "/foto/produk.jpg", empty: "" },
  privacyPhoto: { label: "Banner halaman Privacy Policy", fallback: "/foto/privasi.jpg", empty: "" },
  instagramPhoto: { label: "Tangkapan layar Instagram", fallback: "/foto/instagram.png", empty: "" },
  footerPhoto: { label: "Gambar footer", fallback: "", empty: "Belum ada gambar: footer berlatar hitam." },
  loginPhoto: { label: "Gambar halaman login", fallback: "/foto/kedai.jpg", empty: "" },
  gallery1: { label: "Galeri 1", fallback: "/foto/sosmed.jpg", empty: "" },
  gallery2: { label: "Galeri 2", fallback: "/foto/kedai.jpg", empty: "" },
  gallery3: { label: "Galeri 3", fallback: "/foto/kopi.jpg", empty: "" },
};

export type PhotoKey = keyof typeof photoSlots;

const defaults = new Map(Object.values(textSections).flatMap((section) => section.fields.map((field) => [field.key, field] as const)));

/** Teks untuk bahasa tertentu. Terjemahan kosong mengikuti teks Indonesia buatan admin, kalau ada. */
export function textFor(content: Content, key: string, lang: "id" | "en") {
  const fallback = defaults.get(key)![lang];
  return (lang === "en" ? content[`${key}En`] || content[key] : content[key]) || fallback;
}

/** Size chart disimpan per produk di isian yang sama dengan foto banner. */
export const sizeChartKey = (productId: string) => `sizeChart:${productId}`;

export const photoFor = (content: Content, key: PhotoKey) => content[key] || photoSlots[key].fallback;
