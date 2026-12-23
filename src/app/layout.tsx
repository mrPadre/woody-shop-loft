import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { folio } from "@/shared/styles/fonts";
import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://woody-shop.ru"),
  title: {
    default: "WOODY SHOP — Мебель из дерева и металла",
    template: "%s — WOODY SHOP",
  },
  description:
    "Мебель из дерева и металла мастерской WOODY SHOP в Гатчине. Прихожие, вешалки, полки, стеллажи и кашпо с доставкой по Санкт-Петербургу и Ленинградской области.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    other: [
      { rel: "mask-icon", url: "/favicon.svg", color: "#25231f" },
    ],
  },
  keywords: [
    "мебель из дерева и металла",
    "лофт мебель",
    "мебель на заказ Гатчина",
    "мебель Санкт-Петербург",
    "мебель Ленинградская область",
    "WOODY SHOP",
  ],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "WOODY SHOP",
    title: "WOODY SHOP — мебель из дерева и металла",
    description:
      "Производство в Гатчине. Продажа и доставка мебели из дерева и металла по Санкт-Петербургу и Ленинградской области.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f3eb",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={folio.variable}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
