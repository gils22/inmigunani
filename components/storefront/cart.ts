"use client";

import { useSyncExternalStore } from "react";

// Keranjang disimpan di browser pembeli (localStorage).
// `size` kosong untuk produk tanpa ukuran.
export type CartItem = { slug: string; size: string; qty: number };

const KEY = "cart";
const MAX_QTY = 99;
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let items: CartItem[] | null = null;
let open = false;
// Barang yang sedang dipesan; `null` berarti formulir data pemesan tertutup.
let checkout: CartItem[] | null = null;

const clamp = (qty: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));

/** Buang data rusak. Produk yang tidak dijual lagi disaring saat ditampilkan. */
function load(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return EMPTY;
    return saved.filter(
      (item): item is CartItem =>
        typeof item?.slug === "string" && typeof item.size === "string" && Number.isFinite(item.qty),
    ).map((item) => ({ slug: item.slug, size: item.size, qty: clamp(item.qty) }));
  } catch {
    return EMPTY;
  }
}

const read = () => (items ??= load());
const emit = () => listeners.forEach((listener) => listener());

function save(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Penyimpanan diblokir: keranjang tetap ada selama halaman terbuka.
  }
  emit();
}

function subscribe(listener: () => void) {
  // Samakan isi keranjang antar tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    items = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const same = (a: CartItem, slug: string, size: string) => a.slug === slug && a.size === size;

export function addToCart(slug: string, size: string, qty: number) {
  const current = read();
  save(
    current.some((item) => same(item, slug, size))
      ? current.map((item) => (same(item, slug, size) ? { ...item, qty: clamp(item.qty + qty) } : item))
      : [...current, { slug, size, qty: clamp(qty) }],
  );
}

export function setQty(slug: string, size: string, qty: number) {
  save(read().map((item) => (same(item, slug, size) ? { ...item, qty: clamp(qty) } : item)));
}

export function removeFromCart(slug: string, size: string) {
  save(read().filter((item) => !same(item, slug, size)));
}

export function clearCart() {
  save([]);
}

export function setCartOpen(next: boolean) {
  open = next;
  emit();
}

export function setCheckout(next: CartItem[] | null) {
  checkout = next;
  if (next) open = false;
  emit();
}

export const useCheckout = () => useSyncExternalStore(subscribe, () => checkout, () => null);
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const useCartOpen = () => useSyncExternalStore(subscribe, () => open, () => false);
