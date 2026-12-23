"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  type ChangePasswordState,
} from "./authActions";
import styles from "./admin-auth.module.css";

const initial: ChangePasswordState = { ok: true };

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changePasswordAction, initial);

  return (
    <form action={action} className={styles.passwordCard}>
      <p className={styles.eyebrow}>Аккаунт</p>
      <h2 className={styles.passwordTitle}>Смена пароля</h2>
      <p className={styles.passwordLead}>
        Вход как <strong>{email}</strong>. Пароль хранится в зашифрованном виде.
      </p>

      <label className={styles.field}>
        <span className={styles.label}>Текущий пароль</span>
        <input
          className={styles.input}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Новый пароль</span>
        <input
          className={styles.input}
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Повторите новый пароль</span>
        <input
          className={styles.input}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>

      {state.error && <p className={styles.error}>{state.error}</p>}
      {state.success && <p className={styles.success}>{state.success}</p>}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Сохраняем…" : "Обновить пароль"}
      </button>
    </form>
  );
}
