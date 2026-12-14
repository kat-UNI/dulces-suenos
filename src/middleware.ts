import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role;
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isAccountRoute = nextUrl.pathname.startsWith("/cuenta") && !nextUrl.pathname.startsWith("/cuenta/ingresar") && !nextUrl.pathname.startsWith("/cuenta/registro");

  if (isAdminRoute) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/cuenta/ingresar?callbackUrl=" + encodeURIComponent(nextUrl.pathname), nextUrl));
    if (role !== "admin") return NextResponse.redirect(new URL("/", nextUrl));
  }
  if (isAccountRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/cuenta/ingresar?callbackUrl=" + encodeURIComponent(nextUrl.pathname), nextUrl));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/cuenta/:path*"],
};
