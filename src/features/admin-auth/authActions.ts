"use server";

import { redirect } from "next/navigation";
import {
  changeAdminPassword,
  loginAdmin,
  logoutAdmin,
  requireAdmin,
} from "@/shared/lib/auth";

export type LoginFormState = {
  ok: boolean;
  error?: string;
};

export async function loginAction(
  _prev: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { ok: false, error: "Введите email и пароль" };
  }

  const ok = await loginAdmin(email, password);
  if (!ok) {
    return { ok: false, error: "Неверный email или пароль" };
  }

  // only allow relative admin paths
  const dest = next.startsWith("/admin") ? next : "/admin";
  redirect(dest);
}

export async function logoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}

export type ChangePasswordState = {
  ok: boolean;
  error?: string;
  success?: string;
};

export async function changePasswordAction(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const session = await requireAdmin();

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!current || !next || !confirm) {
    return { ok: false, error: "Заполните все поля" };
  }
  if (next !== confirm) {
    return { ok: false, error: "Новые пароли не совпадают" };
  }

  const result = await changeAdminPassword(session.email, current, next);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }
  return { ok: true, success: "Пароль обновлён" };
}
