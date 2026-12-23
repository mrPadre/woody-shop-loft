import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
} from "./session";

export type AdminIdentity = {
  email: string;
};

export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyScrypt(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  try {
    const calc = scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    if (calc.length !== expected.length) return false;
    return timingSafeEqual(calc, expected);
  } catch {
    return false;
  }
}

/** Burn ~same CPU when the email is unknown. */
function dummyVerify(password: string): boolean {
  const salt = createHash("sha256").update("woody-dummy-salt").digest("hex").slice(0, 32);
  scryptSync(password, salt, 64);
  return false;
}

export async function loginAdmin(email: string, password: string): Promise<boolean> {
  const given = email.toLowerCase().trim();
  if (!given || !password) return false;

  const admin = await prisma.adminUser.findUnique({ where: { email: given } });
  if (!admin) {
    dummyVerify(password);
    return false;
  }
  if (!verifyScrypt(password, admin.passwordHash)) {
    return false;
  }

  const token = await createSessionToken(given);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return true;
}

export async function logoutAdmin(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<AdminIdentity | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  return { email: payload.sub };
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function hasAdminSession(): Promise<boolean> {
  return Boolean(await getSession());
}

export async function changeAdminPassword(
  email: string,
  currentPassword: string,
  nextPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const given = email.toLowerCase().trim();
  const admin = await prisma.adminUser.findUnique({ where: { email: given } });
  if (!admin) {
    dummyVerify(currentPassword);
    return { ok: false, error: "Аккаунт не найден" };
  }
  if (!verifyScrypt(currentPassword, admin.passwordHash)) {
    return { ok: false, error: "Текущий пароль неверен" };
  }
  if (nextPassword.length < 8) {
    return { ok: false, error: "Новый пароль должен быть не короче 8 символов" };
  }
  if (nextPassword === currentPassword) {
    return { ok: false, error: "Новый пароль совпадает с текущим" };
  }

  await prisma.adminUser.update({
    where: { email: given },
    data: { passwordHash: hashAdminPassword(nextPassword) },
  });
  return { ok: true };
}
