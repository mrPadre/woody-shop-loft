import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/shared/config/i18n";
import { SESSION_COOKIE, verifySessionToken } from "@/shared/lib/session";

const intl = createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: "as-needed",
});

function localeFromPath(pathname: string): string {
  const first = pathname.split("/")[1];
  return locales.includes(first as (typeof locales)[number]) ? `/${first}` : "";
}

/** Next.js 16 "proxy" convention — optimistic auth gate + i18n. */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = /(^|\/)admin(\/|$)/.test(pathname);
  const isLogin = /(^|\/)admin\/login(\/|$)/.test(pathname);

  if (isAdminPage && !isLogin) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySessionToken(token);
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `${localeFromPath(pathname)}/admin/login`;
      url.search = "";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return intl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
