import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, type AppRole } from "@/lib/auth-config";
import { verifyJwt } from "@/lib/jwt";

async function readRole(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token || !process.env.JWT_SECRET) {
    return null;
  }

  try {
    const payload = await verifyJwt<{ role?: AppRole }>(token, process.env.JWT_SECRET);
    return payload.role;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await readRole(request);

  if (pathname.startsWith("/teacher")) {
    if (role !== "TEACHER") {
      return NextResponse.redirect(new URL(role === "STUDENT" ? "/student" : "/login", request.url));
    }
  }

  if (pathname.startsWith("/student")) {
    if (role !== "STUDENT") {
      return NextResponse.redirect(new URL(role === "TEACHER" ? "/teacher" : "/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/teacher/:path*", "/student/:path*"],
};
