"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Lang = "id" | "en";

const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  try {
    return localStorage.getItem("lang") === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // Penyimpanan diblokir: pilihan tetap berlaku selama halaman terbuka.
  }
  listeners.forEach((listener) => listener());
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, read, (): Lang => "id");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return lang;
}
