import { eq } from "drizzle-orm";
import { ActionForm } from "@/components/admin/action-form";
import { button, card, field } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { admins } from "@/lib/db/schema";
import { savePassword, saveUsername } from "../../actions";

export default async function ProfilePage() {
  const user = await requireAdmin();
  const [admin] = await db.select().from(admins).where(eq(admins.userId, user.id));
  const passwords = [
    { name: "currentPassword", label: "Password lama", autoComplete: "current-password" },
    { name: "newPassword", label: "Password baru (minimal 8)", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Ulangi password baru", autoComplete: "new-password" },
  ];

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Profil admin</h1>
      <ActionForm action={saveUsername} className={`${card} flex flex-col gap-3`}>
        <label className="text-sm">
          Username
          <input key={admin.username} name="username" required defaultValue={admin.username ?? ""} autoComplete="username" autoCapitalize="none" spellCheck={false} className={`${field} mt-1`} />
        </label>
        <button type="submit" className={`${button} sm:w-fit`}>Simpan username</button>
      </ActionForm>
      <ActionForm action={savePassword} className={`${card} flex flex-col gap-3`}>
        {passwords.map((input) => (
          <label key={input.name} className="text-sm">
            {input.label}
            <input name={input.name} type="password" required autoComplete={input.autoComplete} className={`${field} mt-1`} />
          </label>
        ))}
        <button type="submit" className={`${button} sm:w-fit`}>Ganti password</button>
      </ActionForm>
    </div>
  );
}
