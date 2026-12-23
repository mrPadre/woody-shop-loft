import { getSession } from "@/shared/lib/auth";
import { LoginForm } from "@/features/admin-auth";
import { redirect } from "next/navigation";
import styles from "@/features/admin-auth/admin-auth.module.css";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();
  const { next } = await searchParams;
  if (session) redirect("/admin");

  return (
    <div className={styles.page}>
      <LoginForm next={next} />
    </div>
  );
}
