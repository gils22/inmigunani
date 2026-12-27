"use client";

import { useEffect, useTransition } from "react";
import { logout } from "@/app/admin/actions";
import { IDLE_SECONDS } from "@/lib/auth/idle";

const KEY = "admin-aktif";

/** Mencatat aktivitas admin dan keluar kalau terlalu lama diam. */
export function IdleLogout() {
  const [, start] = useTransition();

  useEffect(() => {
    let pinged = 0;
    let done = false;
    // localStorage: aktivitas di satu tab ikut menghitung untuk tab lain.
    const idle = () => Date.now() - Number(localStorage.getItem(KEY)) > IDLE_SECONDS * 1000;
    const leave = () => {
      if (done) return;
      done = true;
      start(() => logout());
    };
    const touch = () => {
      localStorage.setItem(KEY, String(Date.now()));
      // Cukup sekali semenit memberi tahu server.
      if (Date.now() - pinged < 60_000) return;
      pinged = Date.now();
      fetch("/api/admin-aktif", { method: "POST" }).then((response) => response.status === 401 && leave(), () => {});
    };
    const check = () => idle() && leave();
    const active = () => (idle() ? leave() : touch());

    // Halaman ini hanya tampil kalau server masih menganggap admin aktif.
    touch();
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((name) => window.addEventListener(name, active, { passive: true }));
    document.addEventListener("visibilitychange", check);
    const timer = setInterval(check, 30_000);
    return () => {
      events.forEach((name) => window.removeEventListener(name, active));
      document.removeEventListener("visibilitychange", check);
      clearInterval(timer);
    };
  }, []);

  return null;
}
