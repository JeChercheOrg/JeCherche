import createIntlMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/fr";
    return NextResponse.redirect(url, 308);
  }

  const frenchOnlyPage = request.nextUrl.pathname.match(
    /^\/(fr|en|es|de)\/(a-propos|contact|securite)\/?$/
  );
  if (frenchOnlyPage && frenchOnlyPage[1] !== "fr") {
    const url = request.nextUrl.clone();
    url.pathname = `/fr/${frenchOnlyPage[2]}`;
    return NextResponse.redirect(url, 307);
  }

  const intlResponse = intlMiddleware(request);
  if (frenchOnlyPage) intlResponse.headers.delete("link");

  if (intlResponse.headers.get("location")) {
    return intlResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            intlResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  await supabase.auth.getUser();

  return intlResponse;
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
