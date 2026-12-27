// Saklar halaman dan bagian beranda. Ubah jadi true untuk menampilkannya lagi, lalu deploy ulang.
export const SHOW = {
  /** Halaman /products (tujuan tombol "Lihat koleksi"). Halaman detail tiap produk tetap hidup. */
  productsPage: false,
  aboutPage: false,
  contactPage: false,
  /** Beranda: bagian "Tentang in.migunani". */
  story: false,
  /** Beranda: bagian "Jelajahi IN.MIGUNANI". */
  collections: false,
};

const pages: Record<string, boolean> = { "/products": SHOW.productsPage, "/about": SHOW.aboutPage, "/contact": SHOW.contactPage };

export const isShown = (path: string) => pages[path] ?? true;
