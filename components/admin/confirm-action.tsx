"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useState, useTransition, type ReactNode } from "react";
import type { State } from "@/app/admin/actions";

const button = "inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition-opacity hover:opacity-80 disabled:opacity-50";
const danger = `${button} w-full border border-red-200 bg-white text-red-600 sm:w-auto`;

type Props = {
  title: string;
  description: string;
  confirmLabel?: string;
  /** Isi tombol pemicu; kelasnya bisa diganti lewat className. */
  children: ReactNode;
  className?: string;
  label?: string;
  disabled?: boolean;
};

/** Tombol untuk tindakan yang menghapus: minta persetujuan lewat modal dulu. */
export function ConfirmDialog({ title, description, confirmLabel = "Ya, hapus", children, className = danger, label, disabled, onConfirm }: Props & { onConfirm: () => Promise<State | void> }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function change(next: boolean) {
    if (pending) return;
    setError("");
    setOpen(next);
  }

  function confirm() {
    setError("");
    start(async () => {
      // Tindakan yang memindahkan halaman tidak mengembalikan apa-apa.
      const result = await onConfirm();
      if (result?.error) setError(result.error);
      else setOpen(false);
    });
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={change}>
      <AlertDialog.Trigger className={className} aria-label={label} disabled={disabled}>{children}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-white p-5 text-black shadow-xl outline-none transition-[opacity,scale] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-neutral-600">{description}</AlertDialog.Description>
          {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <AlertDialog.Close disabled={pending} className={`${button} border border-neutral-300`}>Kembali</AlertDialog.Close>
            <button type="button" onClick={confirm} disabled={pending} className={`${button} bg-red-600 text-white`}>{pending ? "Memproses…" : confirmLabel}</button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

/** Versi untuk server action berisi isian form; bisa dipakai langsung dari halaman server. */
export function ConfirmAction({ action, fields, ...props }: Props & { action: (state: State, data: FormData) => Promise<State>; fields: Record<string, string> }) {
  return (
    <ConfirmDialog
      {...props}
      onConfirm={() => {
        const data = new FormData();
        for (const [key, value] of Object.entries(fields)) data.set(key, value);
        return action({}, data);
      }}
    />
  );
}
