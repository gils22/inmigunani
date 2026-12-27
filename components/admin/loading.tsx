import { Spinner } from "@/components/ui/spinner";

export function Loading() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-sm text-neutral-500">
      <Spinner className="size-6" />
      {/* Spinner sudah diberi label untuk pembaca layar; teks ini tidak perlu dibacakan dua kali. */}
      <p aria-hidden="true">Loading...</p>
    </div>
  );
}
