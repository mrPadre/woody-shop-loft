"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createProduct, updateProduct, deleteProduct } from "@/entities/product";
import { requireAdmin } from "@/shared/lib/auth";
import type { ProductContentBlock } from "@/shared/types/product";

const mediaSchema = z.object({
  src: z.string(),
  alt: z.string(),
  objectName: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

const blockSchema = z.object({
  id: z.string(),
  type: z.enum(["markdown", "split", "gallery", "video"]),
  title: z.string(),
  markdown: z.string().optional(),
  image: mediaSchema.optional(),
  images: z.array(mediaSchema).optional(),
  videoSrc: z.string().optional(),
  videoPoster: z.string().optional(),
});

const formSchema = z.object({
  key: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  titleLine1: z.string().min(1),
  titleLine2: z.string().min(1),
  copy: z.string().min(1),
  price: z.number().int().nonnegative().nullable().optional(),
  imageSide: z.enum(["left", "right"]),
  mainPhoto: mediaSchema,
  blocks: z.array(blockSchema).default([]),
});

function toWriteInput(values: z.infer<typeof formSchema>) {
  const blocks: ProductContentBlock[] = values.blocks.map((b) => {
    const block: ProductContentBlock = {
      id: b.id,
      type: b.type,
      title: b.title,
      markdown: b.markdown,
    };
    if (b.image?.src) {
      block.image = {
        src: b.image.src,
        srcset: [],
        alt: b.image.alt,
      };
    }
    if (b.images?.length) {
      block.images = b.images.map((img) => ({
        src: img.src,
        srcset: [],
        alt: img.alt,
      }));
    }
    if (b.videoSrc) {
      block.video = {
        src: b.videoSrc,
        poster: b.videoPoster || undefined,
        title: b.title,
      };
    }
    return block;
  });

  return {
    key: values.key,
    slug: values.slug,
    category: values.category,
    titleLine1: values.titleLine1,
    titleLine2: values.titleLine2,
    copy: values.copy,
    price: values.price ?? null,
    imageSide: values.imageSide,
    mainPhoto: values.mainPhoto,
    blocks,
  };
}

export async function saveProductAction(raw: unknown, mode: "create" | "update") {
  await requireAdmin();
  const parsed = formSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: "Проверьте поля формы" };
  }
  const input = toWriteInput(parsed.data);
  try {
    if (mode === "create") {
      await createProduct(input);
    } else {
      await updateProduct(input.slug, input);
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Не удалось сохранить товар";
    return { ok: false as const, error: msg.includes("Unique") ? "Slug или key уже занят" : msg };
  }
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/catalog");
  revalidatePath(`/products/${input.slug}`);
  return { ok: true as const, slug: input.slug };
}

export async function createProductAction(raw: unknown) {
  const res = await saveProductAction(raw, "create");
  if (res.ok) redirect(`/admin/products/${res.slug}`);
  return res;
}

export async function updateProductAction(raw: unknown) {
  const res = await saveProductAction(raw, "update");
  if (res.ok) redirect(`/admin/products/${res.slug}`);
  return res;
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  if (!slug) return;
  await deleteProduct(slug);
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin/products");
}
