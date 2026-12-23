import type {
  ContentImage,
  ImageSide,
  Product,
  ProductContentBlock,
} from "@/shared/types/product";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/db";

/** Public URL for a stored media key (MinIO object or legacy /images path). */
export function resolveMediaSrc(objectName: string): string {
  if (!objectName) return "";
  if (objectName.startsWith("/")) return objectName;
  if (objectName.startsWith("http://") || objectName.startsWith("https://")) return objectName;
  return `/api/images/${objectName}`;
}

function toContentImage(raw: unknown): ContentImage | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const src = typeof o.src === "string" ? o.src : "";
  if (!src) return undefined;
  const srcset = Array.isArray(o.srcset)
    ? o.srcset.filter((s): s is string => typeof s === "string")
    : typeof o.srcset === "string" && o.srcset
      ? o.srcset.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
  return {
    src: resolveMediaSrc(src),
    srcset: srcset.map((s) => {
      // keep "url 640w" pairs, rewrite only the URL part
      const [u, ...rest] = s.split(" ");
      return [resolveMediaSrc(u), ...rest].join(" ").trim();
    }),
    sizes: typeof o.sizes === "string" ? o.sizes : undefined,
    alt: typeof o.alt === "string" ? o.alt : "",
  };
}

function toContentBlocks(raw: unknown): ProductContentBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: ProductContentBlock[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const type = o.type;
    if (type !== "markdown" && type !== "split" && type !== "gallery" && type !== "video") {
      continue;
    }
    const id = typeof o.id === "string" && o.id ? o.id : `b-${out.length + 1}`;
    const title = typeof o.title === "string" ? o.title : "";
    const block: ProductContentBlock = { id, type, title };

    if (typeof o.markdown === "string") block.markdown = o.markdown;
    const image = toContentImage(o.image);
    if (image) block.image = image;
    if (Array.isArray(o.images)) {
      const images = o.images
        .map(toContentImage)
        .filter((x): x is ContentImage => Boolean(x));
      if (images.length) block.images = images;
    }
    if (type === "video") {
      const video = (o.video ?? o) as Record<string, unknown>;
      const src = typeof video.src === "string" ? video.src : typeof o.videoSrc === "string" ? o.videoSrc : "";
      const poster = typeof video.poster === "string" ? video.poster : typeof o.videoPoster === "string" ? o.videoPoster : undefined;
      if (src) {
        block.video = {
          src: resolveMediaSrc(src),
          poster: poster ? resolveMediaSrc(poster) : undefined,
          title: typeof video.title === "string" ? video.title : title,
        };
      }
    }
    out.push(block);
  }
  return out;
}

function toProduct(row: {
  key: string;
  slug: string;
  category: string;
  titleLine1: string;
  titleLine2: string;
  copy: string;
  price?: number | null;
  angle1: string;
  angle2: string;
  alt1: string;
  alt2: string;
  imageSide: string;
  contentBlocks: unknown;
  sortOrder: number;
  images: { slot: number; objectName: string; alt: string }[];
}): Product {
  const main = row.images.find((i) => i.slot === 0);
  const thumb = main ? resolveMediaSrc(main.objectName) : "";
  return {
    key: row.key,
    slug: row.slug,
    category: row.category,
    title: [row.titleLine1, row.titleLine2],
    copy: row.copy,
    price: row.price ?? null,
    angles: [row.angle1 || "Фото", row.angle2 || "Детали"],
    alt: [row.alt1 || main?.alt || row.titleLine1, row.alt2 || row.titleLine2],
    images: {
      thumb,
      srcset: thumb ? [`${thumb} 1x`] : [],
    },
    imageSide: row.imageSide === "right" ? "right" : "left",
    blocks: toContentBlocks(row.contentBlocks),
  };
}

const orderBy = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];

export async function listProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy,
    include: { images: { orderBy: { slot: "asc" } } },
  });
  return rows.map(toProduct);
}

export async function listAllProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    orderBy,
    include: { images: { orderBy: { slot: "asc" } } },
  });
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { slot: "asc" } } },
  });
  return row ? toProduct(row) : null;
}

export async function getAdjacentProducts(slug: string): Promise<{ prev: Product; next: Product } | null> {
  const all = await listAllProducts();
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1 || all.length === 0) return null;
  const len = all.length;
  return {
    prev: all[(index - 1 + len) % len],
    next: all[(index + 1) % len],
  };
}

/** Main photo for PDP / gallery (single photo per product). */
export function getProductPhotos(product: Product) {
  const src = product.images.thumb;
  return [
    {
      src,
      srcset: product.images.srcset,
      sizes: "(max-width:760px) 100vw,min(50vw,100svh)",
      alt: product.alt[0],
      full: src,
    },
  ];
}

export type ProductWriteInput = {
  key: string;
  slug: string;
  category: string;
  titleLine1: string;
  titleLine2: string;
  copy: string;
  price?: number | null;
  imageSide: ImageSide;
  mainPhoto: {
    src: string;
    alt: string;
    objectName?: string;
    width?: number;
    height?: number;
  };
  blocks: ProductContentBlock[];
};

function mediaObjectName(src: string, objectName?: string): string {
  if (objectName) return objectName;
  if (!src) return "";
  if (src.startsWith("/api/images/")) return src.slice("/api/images/".length);
  return src;
}

function serializeBlocks(blocks: ProductContentBlock[]): Prisma.InputJsonValue {
  return blocks.map((b, index) => {
    const base: Record<string, unknown> = {
      id: b.id || `b-${index + 1}`,
      type: b.type,
      title: b.title,
    };
    if (b.markdown) base.markdown = b.markdown;
    if (b.image?.src) {
      base.image = {
        src: mediaObjectName(b.image.src),
        alt: b.image.alt,
        srcset: b.image.srcset ?? [],
      };
    }
    if (b.images?.length) {
      base.images = b.images.map((img) => ({
        src: mediaObjectName(img.src),
        alt: img.alt,
        srcset: img.srcset ?? [],
      }));
    }
    if (b.video?.src) {
      base.video = {
        src: mediaObjectName(b.video.src),
        poster: b.video.poster ? mediaObjectName(b.video.poster) : undefined,
        title: b.video.title ?? b.title,
      };
    }
    return base as Prisma.InputJsonValue;
  }) as Prisma.InputJsonValue;
}

async function writeImages(
  productId: string,
  input: ProductWriteInput,
  existing: { id: string; slot: number; objectName: string }[],
) {
  const mainName = mediaObjectName(input.mainPhoto.src, input.mainPhoto.objectName);
  const prevMain = existing.find((i) => i.slot === 0);

  if (prevMain && prevMain.objectName !== mainName) {
    await prisma.productImage.delete({ where: { id: prevMain.id } });
    prevMain && (await safeDeleteOrphan(prevMain.objectName));
  }

  if (mainName) {
    await prisma.productImage.upsert({
      where: { productId_slot: { productId, slot: 0 } },
      update: {
        objectName: mainName,
        alt: input.mainPhoto.alt,
        width: input.mainPhoto.width,
        height: input.mainPhoto.height,
      },
      create: {
        productId,
        slot: 0,
        objectName: mainName,
        alt: input.mainPhoto.alt,
        width: input.mainPhoto.width,
        height: input.mainPhoto.height,
      },
    });
  }
}

async function safeDeleteOrphan(objectName: string) {
  if (!objectName || objectName.startsWith("/") || objectName.startsWith("http")) return;
  try {
    const { deleteMedia } = await import("@/shared/lib/minio");
    await deleteMedia(objectName);
  } catch {
    // orphan delete is best-effort
  }
}

export async function createProduct(input: ProductWriteInput): Promise<Product> {
  const created = await prisma.product.create({
    data: {
      key: input.key,
      slug: input.slug,
      category: input.category,
      titleLine1: input.titleLine1,
      titleLine2: input.titleLine2,
      copy: input.copy,
      price: input.price ?? null,
      imageSide: input.imageSide,
      contentBlocks: serializeBlocks(input.blocks ?? []),
      alt1: input.mainPhoto.alt,
      alt2: "",
    },
  });
  await writeImages(created.id, input, []);
  const product = await getProductBySlug(created.slug);
  if (!product) throw new Error("Product create failed");
  return product;
}

export async function updateProduct(slug: string, input: ProductWriteInput): Promise<Product> {
  const existing = await prisma.product.findUnique({
    where: { slug },
    include: { images: true },
  });
  if (!existing) throw new Error("Product not found");

  const updated = await prisma.product.update({
    where: { id: existing.id },
    data: {
      key: input.key,
      slug: input.slug,
      category: input.category,
      titleLine1: input.titleLine1,
      titleLine2: input.titleLine2,
      copy: input.copy,
      price: input.price ?? null,
      imageSide: input.imageSide,
      contentBlocks: serializeBlocks(input.blocks ?? []),
      alt1: input.mainPhoto.alt,
    },
  });
  await writeImages(updated.id, input, existing.images);
  const product = await getProductBySlug(updated.slug);
  if (!product) throw new Error("Product update failed");
  return product;
}

export async function deleteProduct(slug: string): Promise<void> {
  const row = await prisma.product.findUnique({
    where: { slug },
    include: { images: true },
  });
  if (!row) return;
  await prisma.product.delete({ where: { id: row.id } });
  for (const img of row.images) {
    await safeDeleteOrphan(img.objectName);
  }
}
