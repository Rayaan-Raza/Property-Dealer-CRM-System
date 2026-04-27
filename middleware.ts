import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  // Public routes
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/api/auth")
  ) {
    if (token && (pathname === "/login" || pathname === "/signup")) {
      const dashboardUrl =
        token.role === "admin" ? "/admin" : "/agent";
      return NextResponse.redirect(new URL(dashboardUrl, request.url));
    }
    return NextResponse.next();
  }

  // Protected routes — require authentication
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Admin-only routes
  if (pathname.startsWith("/admin") && token.role !== "admin") {
    return NextResponse.redirect(new URL("/agent", request.url));
  }

  // Agent-only routes
  if (pathname.startsWith("/agent") && token.role !== "agent") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/agent/:path*",
    "/login",
    "/signup",
    "/api/leads/:path*",
    "/api/agents/:path*",
    "/api/analytics/:path*",
  ],
};
