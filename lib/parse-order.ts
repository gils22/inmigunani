// Membaca chat pesanan dari WhatsApp. Cocok dengan pesan yang dibuat halaman checkout;
// baris yang tidak dikenali dikembalikan supaya admin memasukkannya sendiri.

export type VariantOption = { id: string; nameId: string; nameEn: string; size: string; price: number; stock: number };

export type ParsedOrder = {
  name: string;
  phone: string;
  address: string;
  items: { variant: string; qty: number }[];
  unknown: string[];
};

const fields = {
  name: /^(?:nama|name)\s*:\s*(.+)$/i,
  phone: /^(?:nomor telepon|no\.? ?hp|no\.? ?telp|telepon|phone number|phone)\s*:\s*(.+)$/i,
  address: /^(?:alamat|address)\s*:\s*(.+)$/i,
};
const itemLine = /^(?:\d+[.)]\s*)?(.+?)\s*(?:\(([^)]*)\))?\s*[x×]\s*(\d+)(?:\s*=.*)?$/i;
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function parseOrder(chat: string, variants: VariantOption[]): ParsedOrder {
  const order: ParsedOrder = { name: "", phone: "", address: "", items: [], unknown: [] };

  for (const raw of chat.split(/\r?\n/)) {
    // Buang awalan saat beberapa pesan disalin sekaligus: "[27/12, 13.12] Budi: ".
    const line = raw.replace(/^\[[^\]]*\]\s*[^:]{1,60}:\s*/, "").replaceAll("*", "").trim();
    const field = (Object.keys(fields) as (keyof typeof fields)[]).find((key) => fields[key].test(line));
    if (field) {
      order[field] = line.match(fields[field])![1].trim();
      continue;
    }
    const item = line.match(itemLine);
    if (!item) continue;
    const [, name, size = "", qty] = item;
    const variant = variants.find((option) => (same(option.nameId, name) || same(option.nameEn, name)) && same(option.size, size));
    if (variant) order.items.push({ variant: variant.id, qty: Math.min(20, Math.max(1, Number(qty))) });
    else order.unknown.push(line);
  }

  return order;
}
