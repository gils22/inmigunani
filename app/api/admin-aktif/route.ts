import { cookies } from "next/headers";
import { IDLE_COOKIE, idleCookie } from "@/lib/auth/idle";

/** Memperpanjang waktu diam selama admin masih memakai dashboard. Yang sudah lewat tidak dihidupkan lagi. */
export async function POST() {
  const store = await cookies();
  if (!store.has(IDLE_COOKIE)) return new Response(null, { status: 401 });
  store.set(idleCookie);
  return new Response(null, { status: 204 });
}
