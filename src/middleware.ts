import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-edge";

/* Middleware runs on the Edge before the request hits the page. We only do a
 * cheap "is a session cookie present?" check here to redirect logged-out users
 * away from protected routes. The cookie's signature is fully verified server-
 * side in the dashboard layout (getSession), so this is defense-in-depth, not
 * the only gate. */

export function middleware(req: NextRequest) {
  const hasCookie = req.cookies.has(SESSION_COOKIE);
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/dashboard") && !hasCookie) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
