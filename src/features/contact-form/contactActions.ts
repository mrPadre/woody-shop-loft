"use server";

import { z } from "zod";
import { createContactRequest } from "@/entities/contact-request";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")),
  message: z.string().min(5),
  product: z.string().optional(),
});

export async function submitContactRequest(raw: unknown) {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: "Проверьте поля формы" };
  }
  try {
    await createContactRequest({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      message: parsed.data.message,
      product: parsed.data.product || undefined,
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Не удалось сохранить заявку" };
  }
}
