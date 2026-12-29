"use client";

import { ClipboardList, House, Shirt, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Beranda", icon: House },
  { href: "/admin/pesanan", label: "Pesanan", icon: ClipboardList },
  { href: "/admin/produk", label: "Produk", icon: Shirt },
  { href: "/admin/keuangan", label: "Keuangan", icon: Wallet },
];

/** Di ponsel menjadi tab bar di bawah layar, di layar lebar menjadi menu di header. */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      // Sebagian browser/ekstensi menyisipkan style pada bar yang menempel di bawah layar sebelum React aktif.
      suppressHydrationWarning
      aria-label="Menu dashboard"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:pb-0"
    >
      <ul className="grid grid-cols-4 md:flex md:gap-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium md:h-10 md:flex-row md:gap-2 md:rounded-full md:px-4 md:text-sm ${active ? "text-black md:bg-black md:text-white" : "text-neutral-400 hover:text-black"}`}
              >
                <span className={`flex h-7 w-14 items-center justify-center rounded-full md:h-auto md:w-auto ${active ? "bg-black text-white md:bg-transparent" : ""}`}>
                  <Icon className="size-5 md:size-4" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
