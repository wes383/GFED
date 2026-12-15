import { NextResponse, type NextRequest } from "next/server";
import { MDBLIST_BYPASS_COOKIE } from "@/lib/geo";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Sets the operator's MDBList quota bypass cookie when the token matches
 * MDBLIST_BYPASS_TOKEN, then returns to the home page.
 */
export function GET(request: NextRequest) {
  const token = process.env.MDBLIST_BYPASS_TOKEN;
  const provided = request.nextUrl.searchParams.get("token");

  if (!token || !provided || provided !== token) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const res = NextResponse.redirect(new URL("/", request.url));
  res.cookies.set(MDBLIST_BYPASS_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
  return res;
}
