"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { DateRange } from "react-day-picker";
import { id } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { button } from "./ui";

// Tanggal diolah sebagai tanggal lokal "YYYY-MM-DD" supaya tidak bergeser karena zona waktu.
const toDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const toValue = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
const label = (date: Date) => date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
// Pendek supaya muat di setengah layar ponsel: "28 Nov" atau "28/11–29/12".
const numeric = (date: Date) => `${date.getDate()}/${date.getMonth() + 1}`;
const rangeLabel = (from: Date, to: Date) => (from.getTime() === to.getTime() ? label(from) : `${numeric(from)}–${numeric(to)}`);

// Hari ini menurut waktu toko (WIB), bukan zona waktu HP.
const jakartaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const subscribe = () => () => {};

/** Rentang tombol cepat, semuanya sampai hari ini. Minggu dimulai hari Senin. */
function quickRanges(today: string) {
  const to = toDate(today);
  const monday = new Date(to.getFullYear(), to.getMonth(), to.getDate() - ((to.getDay() + 6) % 7));
  return [
    { label: "Hari ini", from: to, to },
    { label: "Minggu ini", from: monday, to },
    { label: "Bulan ini", from: new Date(to.getFullYear(), to.getMonth(), 1), to },
  ];
}

/** Pilih satu tanggal atau rentang. Kosong berarti semua waktu. */
export function DateFilter({ from, to, path = "/admin/keuangan", search = "" }: { from: string; to: string; path?: string; search?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>(from ? { from: toDate(from), to: toDate(to) } : undefined);
  // Kosong saat dirender di server: tanggal hari ini hanya dibaca di browser.
  const today = useSyncExternalStore(subscribe, jakartaToday, () => "");
  const quick = today ? quickRanges(today) : [];
  const match = quick.find((option) => from === toValue(option.from) && to === toValue(option.to));
  const selected = !from ? "Semua waktu" : (match?.label ?? "Rentang lain");
  // "Rentang lain" hanya muncul kalau rentangnya dipilih sendiri di kalender.
  const items = ["Semua waktu", ...quick.map((option) => option.label), ...(from && !match ? ["Rentang lain"] : [])].map((label) => ({ value: label, label }));
  const period = from ? rangeLabel(toDate(from), toDate(to)) : "Pilih tanggal";

  function show(next: DateRange | undefined) {
    setOpen(false);
    const params = new URLSearchParams(next?.from ? { dari: toValue(next.from), sampai: toValue(next.to ?? next.from) } : {});
    if (search) params.set("cari", search);
    router.push(params.size ? `${path}?${params}` : path);
  }

  function choose(value: string | null) {
    if (value === "Rentang lain") return;
    const option = quick.find((item) => item.label === value);
    setRange(option);
    show(option);
  }

  return (
    <div className="grid grid-cols-[9fr_11fr] gap-2 sm:w-96">
      <Select items={items} value={selected} onValueChange={choose}>
        <SelectTrigger aria-label="Pilih periode" className="w-full cursor-pointer rounded-[12px] border-neutral-200 bg-white px-3 font-medium data-[size=default]:h-11">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="py-2.5">
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="group flex h-11 min-w-0 cursor-pointer items-center gap-2 rounded-[12px] border border-neutral-200 bg-white px-3 text-sm font-medium">
          <CalendarDays className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-left">{period}</span>
          <ChevronDown className="size-4 shrink-0 text-neutral-500 transition-transform group-data-popup-open:rotate-180" aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto items-center gap-3 p-3">
          <Calendar mode="range" locale={id} selected={range} onSelect={setRange} defaultMonth={range?.from} className="p-0 [--cell-size:--spacing(9)]" />
          <p className="text-xs text-neutral-500">Ketuk tanggal awal, lalu tanggal akhir.</p>
          <div className="flex w-full gap-2">
            <button type="button" onClick={() => show(range)} disabled={!range?.from} className={`${button} flex-1`}>Tampilkan</button>
            <button
              type="button"
              onClick={() => {
                setRange(undefined);
                show(undefined);
              }}
              className="h-11 flex-1 cursor-pointer rounded-full border border-neutral-300 text-sm font-medium"
            >
              Semua waktu
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
