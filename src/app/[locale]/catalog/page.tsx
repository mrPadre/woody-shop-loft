import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/shared/config/i18n";
import { CatalogGrid } from "@/widgets/catalog-grid";
import { listProducts } from "@/entities/product";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Catalog");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/catalog" },
  };
}

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);

  const products = await listProducts();

  return (
    <main>
      <CatalogGrid products={products} />
    </main>
  );
}
