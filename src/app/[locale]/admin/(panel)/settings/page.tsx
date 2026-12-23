import { requireAdmin } from "@/shared/lib/auth";
import { PasswordForm } from "@/features/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdmin();

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">WOODY SHOP</p>
          <h1 className="adminTitle">Настройки</h1>
          <p className="adminLead">
            Безопасность аккаунта администратора мастерской.
          </p>
        </div>
      </header>

      <PasswordForm email={session.email} />
    </div>
  );
}
