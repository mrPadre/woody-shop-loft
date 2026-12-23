"use server";

import { revalidatePath } from "next/cache";
import {
  createCategory,
  deleteCategory,
  updateCategory,
  categorySlugify,
  type CategoryDto,
} from "@/entities/category";
import { requireAdmin } from "@/shared/lib/auth";

export type CategoryFormState = {
  ok: boolean;
  error?: string;
  categories?: CategoryDto[];
};

function parseForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slugRaw = String(formData.get("slug") ?? "").trim();
  const slug = slugRaw || categorySlugify(name);
  return { name, slug };
}

export async function createCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const { name, slug } = parseForm(formData);
  if (!name || !slug) {
    return { ok: false, error: "Укажите название категории" };
  }
  try {
    await createCategory({ name, slug });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true };
  } catch {
    return { ok: false, error: "Категория уже существует или данные некорректны" };
  }
}

export async function updateCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { name, slug } = parseForm(formData);
  const sortOrder = formData.get("sortOrder");
  if (!id || !name || !slug) {
    return { ok: false, error: "Заполните название и slug" };
  }
  try {
    await updateCategory(id, {
      name,
      slug,
      sortOrder: sortOrder === "" || sortOrder === null ? undefined : Number(sortOrder),
    });
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true };
  } catch {
    return { ok: false, error: "Не удалось сохранить категорию" };
  }
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  try {
    await deleteCategory(id);
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
  } catch {
    // category in use or missing — ignore
  }
}
