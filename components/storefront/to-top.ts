import type { MouseEvent } from "react";

/** Untuk tautan ke beranda: kalau sudah di beranda, gulir kembali ke paling atas. */
export function toTop(event: MouseEvent<HTMLAnchorElement>) {
  // Buka di tab baru (Ctrl/Cmd/Shift + klik) dibiarkan seperti biasa.
  if (location.pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  if (location.hash) history.replaceState(null, "", "/");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}
