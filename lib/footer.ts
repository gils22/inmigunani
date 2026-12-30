// Menu footer diatur admin, disimpan sebagai JSON di isian `footerLinks`.
import { isShown } from "./features";
import type { Content } from "./content";

export type FooterLink = { label: string; en: string; url: string };

export const MAX_FOOTER_LINKS = 8;

/** Halaman di web ini ("/…"), alamat web, email, atau nomor telepon. */
export const isFooterUrl = (url: string) => /^(\/(?!\/)|https?:\/\/|mailto:|tel:)\S*$/i.test(url);

/** Yang belum pernah disimpan memakai menu bawaan; daftar yang dikosongkan tetap kosong. */
export function footerLinks(content: Content, instagram: string): FooterLink[] {
  if (content.footerLinks) return JSON.parse(content.footerLinks) as FooterLink[];
  return [
    { label: "Beranda", en: "Home", url: "/" },
    { label: "Produk", en: "Products", url: "/products" },
    { label: "Tentang", en: "About", url: "/about" },
    { label: "Instagram", en: "", url: instagram },
  ].filter((link) => isShown(link.url));
}
