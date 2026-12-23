import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/shared/config/i18n";
import { ContactSection } from "@/widgets/contact-section";
import { getProductBySlug } from "@/entities/product";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contacts" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: "/contacts" },
  };
}

export default async function ContactsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);

  const { product } = await searchParams;
  const item = product ? await getProductBySlug(product) : null;

  return (
    <ContactSection
      productSlug={item?.slug}
      productTitle={item ? item.title.join(" ") : undefined}
    />
  );
}
