import { NextResponse } from "next/server";

import { auth } from "@/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const kind = req.auth?.user?.kind;
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/super-admin")) {
    if (pathname === "/super-admin/connexion") {
      if (isLoggedIn && kind === "super_admin") return NextResponse.redirect(new URL("/super-admin/agences", req.url));
      return NextResponse.next();
    }
    if (!isLoggedIn || kind !== "super_admin") {
      const loginUrl = new URL("/super-admin/connexion", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // /admin/* — a super admin has no tenantId, tenant pages assume one.
  if (isLoggedIn && kind === "super_admin") {
    return NextResponse.redirect(new URL("/super-admin/agences", req.url));
  }

  if (pathname === "/admin/connexion") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL("/admin/connexion", req.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/super-admin/:path*"],
};
