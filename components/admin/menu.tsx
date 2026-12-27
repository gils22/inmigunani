import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { admins } from "@/lib/db/schema";
import { MenuList } from "./menu-list";

export async function AdminMenu() {
  const user = await requireAdmin();
  const [admin] = await db.select().from(admins).where(eq(admins.userId, user.id));
  return <MenuList username={admin?.username ?? "admin"} />;
}
