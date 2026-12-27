/** Alamat daftar produk dengan filter dan halaman. */
export function productsHref(status: string, category: string, page = 1) {
  const params = new URLSearchParams();
  if (status) params.set("stok", status);
  if (category) params.set("kategori", category);
  if (page > 1) params.set("hal", String(page));
  return `/admin/produk${params.size ? `?${params}` : ""}`;
}
