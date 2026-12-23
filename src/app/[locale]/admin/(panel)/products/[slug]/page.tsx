import { listCategories } from "@/entities/category";
import { ProductForm } from "@/features/product-form";
import { getProductBySlug, getProductPhotos } from "@/entities/product";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const photos = getProductPhotos(product);
  const categories = await listCategories();

  return (
    <div className="adminPage">
      <header className="adminPageHead">
        <div>
          <p className="adminEyebrow">Товар</p>
          <h1 className="adminTitle">{product.title.join(" ")}</h1>
        </div>
      </header>
      <ProductForm
        mode="update"
        categories={categories}
        defaultValues={{
          key: product.key,
          slug: product.slug,
          category: product.category,
          titleLine1: product.title[0],
          titleLine2: product.title[1],
          copy: product.copy,
          price: product.price ?? null,
          imageSide: product.imageSide ?? "left",
          mainPhoto: {
            src: photos[0].src,
            alt: photos[0].alt,
          },
          blocks: (product.blocks ?? []).map((b) => ({
            id: b.id,
            type: b.type,
            title: b.title,
            markdown: b.markdown ?? "",
            image: b.image
              ? {
                  src: b.image.src,
                  alt: b.image.alt,
                }
              : undefined,
            images: b.images?.map((img) => ({
              src: img.src,
              alt: img.alt,
            })),
            videoSrc: b.video?.src ?? "",
            videoPoster: b.video?.poster ?? "",
          })),
        }}
      />
    </div>
  );
}
