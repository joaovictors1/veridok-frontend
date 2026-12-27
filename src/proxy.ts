import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { REFRESH_COOKIE } from "@/server/session-cookie";

const OPEN_PAGES = ["/client/login", "/client/register", "/client/reset-password", "/client/confirm-email"];

/** Sends visitors without a session to the sign-in page. Only a shortcut: the API is what checks every request. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (OPEN_PAGES.includes(pathname) || request.cookies.has(REFRESH_COOKIE)) return NextResponse.next();

  const login = request.nextUrl.clone();
  login.pathname = "/client/login";
  login.search = "";
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = { matcher: "/client/:path*" };
