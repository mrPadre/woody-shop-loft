import { getRequestConfig } from "next-intl/server";
import ru from "../../messages/ru.json";

export const locales = ["ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ru";

const messagesByLocale: Record<Locale, typeof ru> = {
  ru,
};

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }
  return {
    locale,
    messages: messagesByLocale[locale as Locale],
  };
});
