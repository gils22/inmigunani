"use client";

import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productsHref } from "./product-href";

type Option = { value: string; label: string };

export function ProductFilter({ status, category, categories }: { status: string; category: string; categories: Option[] }) {
  const router = useRouter();
  const statuses = [
    { value: "", label: "Semua stok" },
    { value: "ready", label: "Ready" },
    { value: "habis", label: "Stok habis" },
  ];
  const groups = [{ value: "", label: "Semua kategori" }, ...categories];

  const dropdown = (label: string, value: string, options: Option[], change: (value: string) => void) => (
    <Select items={options} value={value} onValueChange={(next) => change(next ?? "")}>
      <SelectTrigger aria-label={label} className="w-full cursor-pointer rounded-[12px] border-neutral-200 bg-white px-3 data-[size=default]:h-11 sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="cursor-pointer py-2.5 pl-2.5">{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex">
      {dropdown("Filter stok", status, statuses, (next) => router.push(productsHref(next, category)))}
      {dropdown("Filter kategori", category, groups, (next) => router.push(productsHref(status, next)))}
    </div>
  );
}
