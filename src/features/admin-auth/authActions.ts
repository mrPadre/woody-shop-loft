"use server";

import { redirect } from "next/navigation";
import { loginAdmin, logoutAdmin } from "@/shared/lib/auth";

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
