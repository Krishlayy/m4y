import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

/**
 * The admin app lives internally under /admin/*, but that URL is hidden:
 *  - The sign-in page is only reachable at a secret path (ADMIN_PATH env var),
 *    wired up as a rewrite in next.config.ts.
 *  - /admin/* answers 404 to anyone without a valid session, so it cannot be
 *    discovered by guessing. Real protection is still the password; the secret
 *    path just removes the door from bot scans.
 */
export default auth((req) => {
  if (!req.auth) {
    return NextResponse.rewrite(new URL("/__not-found", req.nextUrl));
  }

  const { pathname } = req.nextUrl;
  if (pathname === "/admin" || pathname === "/admin/" || pathname.startsWith("/admin/login")) {
    return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl));
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
});

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
