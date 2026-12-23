import { prisma } from "@/shared/lib/db";

export type CategoryDto = {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
};

export async function listCategories(): Promise<CategoryDto[]> {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    sortOrder: c.sortOrder,
  }));
}

export async function createCategory(input: { name: string; slug: string }) {
  return prisma.category.create({
    data: {
      name: input.name.trim(),
      slug: input.slug.trim(),
    },
  });
}

export async function updateCategory(
  id: string,
  input: { name: string; slug: string; sortOrder?: number },
) {
  return prisma.category.update({
    where: { id },
    data: {
      name: input.name.trim(),
      slug: input.slug.trim(),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}

export function categorySlugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[а-яё]/g, (c) => {
      const map: Record<string, string> = {
        а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
        и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
        с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
        ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
      };
      return map[c] ?? c;
    })
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
