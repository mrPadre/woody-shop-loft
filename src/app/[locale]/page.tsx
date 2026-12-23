import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/shared/config/i18n";
import { HomeHero } from "@/widgets/home-hero";
import { CatalogGrid } from "@/widgets/catalog-grid";
import { listProducts, getProductBySlug } from "@/entities/product";

export const metadata: Metadata = {
  title: "WOODY SHOP — мебель из дерева и металла в Гатчине",
  description:
    "Мастерская WOODY SHOP в Гатчине: лофт-мебель из массива дерева и чёрного металла. Продажа и доставка по Санкт-Петербургу и Ленинградской области.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);

  const products = await listProducts();
  const featured = products[0] ?? (await getProductBySlug("stellazh"));

  return (
    <main>
      <HomeHero
        hero={{
          src: featured?.images.thumb ?? products[0]?.images.thumb ?? "/images/room1152.webp",
          srcSet: featured?.images.srcset.join(", ") ?? "",
          sizes: "(max-width:760px) 100vw,57vw",
          alt: featured?.alt[0] ?? "Изделие WOODY SHOP",
          caption: featured?.title.join(" ") ?? "WOODY SHOP",
          href: featured ? `/products/${featured.slug}` : "/catalog",
          expandLabel: "Увеличить фото",
        }}
      />
      <div id="catalog">
        <CatalogGrid products={products} />
      </div>
    </main>
  );
}
