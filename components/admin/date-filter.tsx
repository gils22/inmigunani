"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { id } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { button, card } from "./ui";

// Tanggal diolah sebagai tanggal lokal "YYYY-MM-DD" supaya tidak bergeser karena zona waktu.
const toDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const toValue = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
const label = (date: Date) => date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

/** Pilih satu tanggal atau rentang. Kosong berarti semua waktu. */
export function DateFilter({ from, to, path = "/admin/keuangan" }: { from: string; to: string; path?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>(from ? { from: toDate(from), to: toDate(to) } : undefined);
  const period = from ? (from === to ? label(toDate(from)) : `${label(toDate(from))} – ${label(toDate(to))}`) : "Semua waktu";

  function show(next: DateRange | undefined) {
    setOpen(false);
    router.push(next?.from ? `${path}?dari=${toValue(next.from)}&sampai=${toValue(next.to ?? next.from)}` : path);
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="group flex h-11 w-full cursor-pointer items-center gap-2 rounded-[12px] border border-neutral-200 bg-white px-3 text-sm font-medium sm:w-80">
        <CalendarDays className="size-4" aria-hidden />
        <span className="flex-1 text-left">{period}</span>
        <ChevronDown className="size-4 transition-transform group-data-panel-open:rotate-180" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className={`${card} mt-2 flex flex-col items-center gap-3 sm:w-80`}>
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
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
