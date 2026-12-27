"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Catalog } from "@/lib/products";

const CatalogContext = createContext<Catalog | null>(null);

export function CatalogProvider({ value, children }: { value: Catalog; children: ReactNode }) {
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("CatalogProvider belum dipasang.");
  return catalog;
}
