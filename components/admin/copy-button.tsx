"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin rekap ini:", text);
    }
  }

  return (
    <button type="button" onClick={copy} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-4 text-sm font-medium">
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {copied ? "Tersalin" : "Salin rekap"}
    </button>
  );
}
