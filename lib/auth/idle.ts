// Admin keluar otomatis kalau dashboard tidak dipakai selama ini.
export const IDLE_SECONDS = 30 * 60;

export const IDLE_COOKIE = "admin_aktif";

// Cookie ini hilang sendiri dari browser setelah IDLE_SECONDS, termasuk saat tab sudah ditutup.
export const idleCookie = { name: IDLE_COOKIE, value: "1", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: IDLE_SECONDS } as const;
