import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || nextUrl.host;
  const forwardedProto = (req.headers.get("x-forwarded-proto") || nextUrl.protocol.replace(":", "")).split(",")[0];
  const baseOrigin = `${forwardedProto}://${forwardedHost}`;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as any)?.role;
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isAccountRoute = nextUrl.pathname.startsWith("/cuenta") && !nextUrl.pathname.startsWith("/cuenta/ingresar") && !nextUrl.pathname.startsWith("/cuenta/registro");

  if (isAdminRoute) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/cuenta/ingresar?callbackUrl=" + encodeURIComponent(nextUrl.pathname), baseOrigin));
    if (role !== "admin") return NextResponse.redirect(new URL("/", baseOrigin));
  }
  if (isAccountRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/cuenta/ingresar?callbackUrl=" + encodeURIComponent(nextUrl.pathname), baseOrigin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/cuenta/:path*"],
};
