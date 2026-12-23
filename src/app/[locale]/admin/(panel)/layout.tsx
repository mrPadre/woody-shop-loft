import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/shared/lib/auth";
import { AdminNav } from "./AdminNav";
import { LogoutButton } from "./LogoutButton";
import styles from "../admin.module.css";

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await requireAdmin();
  const t = await getTranslations("Admin");

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <Link href="/" className={styles.brandLink}>
            WOODY <em>shop</em>
          </Link>
          <p className={styles.brandSub}>Мастерская · админ</p>
        </div>
        <AdminNav label={t("title")} />
        <LogoutButton email={session.email} />
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
