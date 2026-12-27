import { auth } from "@/lib/auth/server";

// Memperbarui sesi dan mengalihkan yang belum login. Hak admin tetap dicek di requireAdmin().
export default auth.middleware({ loginUrl: "/admin/login" });

export const config = { matcher: ["/admin", "/admin/((?!login).*)"] };
