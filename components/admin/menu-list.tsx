"use client";

import { ChevronDown, ExternalLink, LogOut, Menu, Store, UserRound, Wallet } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { logout } from "@/app/admin/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const links = [
  { href: "/admin/keuangan", label: "Keuangan", icon: Wallet },
  { href: "/admin/profil", label: "Profil admin", icon: UserRound },
  { href: "/", label: "Lihat toko", icon: ExternalLink },
];
const item = "h-11 cursor-pointer gap-3 px-3 text-sm";
// Menu baru untuk pengelolaan toko cukup ditambahkan di sini.
const storeLinks = [
  { href: "/admin/toko", label: "Info toko" },
  { href: "/admin/toko/chat", label: "Template chat" },
  { href: "/admin/toko/stok", label: "Stok menipis" },
  { href: "/admin/toko/banner", label: "Foto & teks" },
];

export function MenuList({ username }: { username: string }) {
  const [, start] = useTransition();
  const [storeOpen, setStoreOpen] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Menu admin" className="-mr-2 flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-neutral-100">
        <Menu className="size-6" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 bg-white text-black">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">Masuk sebagai {username}</DropdownMenuLabel>
          {/* Dibuka di tempat: submenu yang melebar ke samping sempit di layar ponsel. */}
          <DropdownMenuItem closeOnClick={false} onClick={() => setStoreOpen(!storeOpen)} aria-expanded={storeOpen} className={item}>
            <Store aria-hidden /> Kelola toko
            <ChevronDown aria-hidden className={`ml-auto transition-transform ${storeOpen ? "rotate-180" : ""}`} />
          </DropdownMenuItem>
          {storeOpen &&
            storeLinks.map((link) => (
              <DropdownMenuItem key={link.href} render={<Link href={link.href} />} className={`${item} pl-10`}>
                {link.label}
              </DropdownMenuItem>
            ))}
          {links.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem key={href} render={<Link href={href} />} className={item}>
              <Icon aria-hidden /> {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => start(() => logout())} className={item}>
          <LogOut aria-hidden /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
