import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { button, field } from "@/components/admin/ui";
import { login } from "../actions";

export const metadata: Metadata = { title: "Login admin | in.migunani", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-white text-black md:grid-cols-2">
      {/* Di ponsel foto disembunyikan supaya form langsung terlihat. */}
      <div className="relative hidden bg-[#d9d4cd] md:block">
        <Image src="/foto/kedai.jpg" alt="Suasana kedai kopi" fill priority sizes="(min-width: 768px) 50vw, 1px" className="object-cover object-[65%_center]" />
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-block">
            <Image src="/logo.png" alt="in.migunani, beranda" width={160} height={54} priority className="h-auto w-[160px]" />
          </Link>
          <ActionForm action={login} className="mt-10 flex flex-col gap-3">
            <h1 className="text-[28px] font-semibold">Login admin</h1>
            <label className="text-sm">
              Username
              <input name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false} className={`${field} mt-1.5 h-11`} />
            </label>
            <label className="text-sm">
              Password
              <input name="password" type="password" required autoComplete="current-password" className={`${field} mt-1.5 h-11`} />
            </label>
            <button type="submit" className={`${button} mt-2 h-11`}>Masuk</button>
          </ActionForm>
        </div>
      </div>
    </main>
  );
}
