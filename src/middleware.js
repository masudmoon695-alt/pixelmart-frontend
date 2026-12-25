import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";

const protectedPrefixes = ["/profile", "/checkout", "/payment", "/dashboard", "/unauthorized"];

function isProtected(pathname) {
  return protectedPrefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function middleware(request) {
  const { pathname, search } = request.nextUrl;
  if (!isProtected(pathname)) return NextResponse.next();

  // Optimistic cookie check only. Real auth is enforced client/server-side.
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    const callback = pathname + (search || "");
    loginUrl.searchParams.set("callbackUrl", callback);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/checkout/:path*", "/payment/:path*", "/dashboard/:path*", "/unauthorized"],
};
