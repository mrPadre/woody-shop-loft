import { logoutAction } from "@/features/admin-auth";
import styles from "../admin.module.css";

export function LogoutButton({ email }: { email: string }) {
  return (
    <form action={logoutAction} className={styles.logoutForm}>
      <span className={styles.logoutEmail} title={email}>
        {email}
      </span>
      <button type="submit" className={styles.logoutBtn}>
        Выйти
      </button>
    </form>
  );
}
