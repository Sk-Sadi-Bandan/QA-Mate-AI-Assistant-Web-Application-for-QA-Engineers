import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, NOT_SET_UP, accessMode, isUnlocked } from "@/lib/access";

/** Sob API password chara bondho; page gulo guest dekhte pare */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/api/access" || isUnlocked(request.cookies.get(ACCESS_COOKIE)?.value)) {
    return NextResponse.next();
  }
  const error = accessMode() === "blocked" ? NOT_SET_UP : "Enter the password to use this feature.";
  return NextResponse.json({ error }, { status: 401 });
}

export const config = { matcher: "/api/:path*" };
