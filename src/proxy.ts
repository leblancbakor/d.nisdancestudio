import { NextResponse, type NextRequest } from "next/server";

/**
 * Language routing. Dutch pages live under /nl; English pages keep their
 * plain addresses (/classes) and are served from the [lang]=en route behind
 * the scenes. /en/... is redirected to the plain address so each page has
 * one URL per language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/nl" || pathname.startsWith("/nl/")) return NextResponse.next();

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next internals, Vercel internals, Studio, admin, API
  // routes and files (anything with a dot: sitemap.xml, icon.png, media/…).
  matcher: ["/((?!_next|_vercel|studio|admin|api|.*\\..*).*)"],
};
