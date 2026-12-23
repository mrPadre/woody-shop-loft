import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/shared/config/i18n";
import { ProductStory } from "@/widgets/product-story";
import {
  getAdjacentProducts,
  getProductBySlug,
  getProductPhotos,
  listAllProducts,
} from "@/entities/product";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const all = await listAllProducts();
  return locales.flatMap((locale) => all.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.title.join(" ")} — ${product.category}`,
    description: `${product.copy} Производство в Гатчине, доставка по Санкт-Петербургу и Ленинградской области.`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.title.join(" ")} — WOODY SHOP`,
      description: product.copy,
      type: "website",
      images: product.images.thumb ? [{ url: product.images.thumb }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations("Product");
  const tc = await getTranslations("Contacts");
  const photos = getProductPhotos(product);
  const adjacent = await getAdjacentProducts(product.slug);
  if (!adjacent) notFound();

  const galleryPhotos = [
    {
      src: photos[0].src,
      srcSet: photos[0].srcset.join(", "),
      full: photos[0].full,
      alt: photos[0].alt,
      angle: product.angles[0],
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title.join(" "),
    description: product.copy,
    category: product.category,
    url: `/products/${product.slug}`,
    image: [photos[0].src].filter(Boolean),
    brand: {
      "@type": "Brand",
      name: "WOODY SHOP",
      description: "Мебель из дерева и металла, производство в Гатчине",
    },
    manufacturer: {
      "@type": "Organization",
      name: "WOODY SHOP",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Гатчина",
        addressRegion: "Ленинградская область",
        addressCountry: "RU",
      },
    },
    areaServed: [
      { "@type": "City", name: "Санкт-Петербург" },
      { "@type": "AdministrativeArea", name: "Ленинградская область" },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductStory
        product={product}
        labels={{
          previous: t("previous"),
          next: t("next"),
          adjacentLabel: t("adjacentLabel"),
          openPhoto: t("openPhoto"),
          blocks: t("blocks"),
          home: t("home"),
          orderCta: tc("ctaProduct"),
        }}
        photos={galleryPhotos}
        prev={adjacent.prev}
        next={adjacent.next}
      />
    </main>
  );
}
