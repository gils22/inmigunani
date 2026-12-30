// Tipe data katalog. Isinya berasal dari database (lihat lib/catalog.ts).

export type Text = { id: string; en: string };

export type Product = {
  slug: string;
  category: string;
  name: Text;
  price: number;
  images: { src: string; label: Text }[];
  /** Kosong untuk produk tanpa ukuran (tote bag, tumbler, dll.). */
  sizes?: string[];
  /** Sisa stok per ukuran; produk tanpa ukuran memakai kunci "". */
  stock: Record<string, number>;
  /** Poin singkat di bawah tombol beli. */
  facts?: Text[];
  /** Gambar tabel ukuran; kosong kalau admin belum mengunggahnya. */
  sizeChart?: string;
};

export type StoreInfo = {
  whatsapp: string;
  address: string;
  hours: string;
  instagram: string;
  instagramHandle: string;
  mapsUrl: string;
};

export type Catalog = { products: Product[]; categories: Record<string, Text>; info: StoreInfo; content: Record<string, string> };

export function isSoldOut(product: Product) {
  return Object.values(product.stock).every((count) => count === 0);
}

export function formatPrice(price: number) {
  return `Rp ${price.toLocaleString("id-ID")}`;
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
