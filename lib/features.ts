// Saklar halaman dan bagian beranda yang disimpan dulu, beserta isian pengelolanya di dashboard.
// Ganti `false` menjadi `true` untuk menayangkan, atau menjadi `local` supaya tampil di `next dev` saja.

export const SHOW = {
  /** Halaman /products (tujuan tombol "Lihat koleksi"). Halaman detail tiap produk selalu hidup. */
  productsPage: false,
  aboutPage: false,
  contactPage: false,
  /** Beranda: bagian "Tentang in.migunani". */
  story: false,
  /** Beranda: bagian "Jelajahi IN.MIGUNANI". */
  collections: false,
  /** Beranda: ajakan "Ikuti kami di Instagram". */
  social: false,
  /** Dashboard Keuangan: tombol "Unduh Excel (CSV)". */
  financeExport: false,
};

const pages: Record<string, boolean> = { "/products": SHOW.productsPage, "/about": SHOW.aboutPage, "/contact": SHOW.contactPage };

export const isShown = (path: string) => pages[path] ?? true;
