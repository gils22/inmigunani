import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { admins } from "@/lib/db/schema";
import { IDLE_COOKIE } from "./idle";
import { auth } from "./server";

export async function isAdmin(userId: string) {
  const rows = await db.select().from(admins).where(eq(admins.userId, userId));
  return rows.length > 0;
}

/** Wajib dipanggil di setiap halaman dan server action dashboard. */
export async function requireAdmin() {
  if (!(await cookies()).has(IDLE_COOKIE)) redirect("/admin/login");
  const { data: session } = await auth.getSession();
  if (!session?.user || !(await isAdmin(session.user.id))) redirect("/admin/login");
  return session.user;
}
