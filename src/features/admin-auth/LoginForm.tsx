"use client";

import { useActionState } from "react";
import { loginAction, type LoginFormState } from "./authActions";
import styles from "./admin-auth.module.css";

const initial: LoginFormState = { ok: true };

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className={styles.card}>
      <p className={styles.eyebrow}>WOODY SHOP</p>
      <h1 className={styles.title}>Вход в мастерскую</h1>
      <p className={styles.lead}>Панель управления каталогом и контентом</p>

      {next && <input type="hidden" name="next" value={next} />}

      <label className={styles.field}>
        <span className={styles.label}>Email</span>
        <input
          className={styles.input}
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Пароль</span>
        <input
          className={styles.input}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>

      {state.error && <p className={styles.error}>{state.error}</p>}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Входим…" : "Войти"}
      </button>
    </form>
  );
}
