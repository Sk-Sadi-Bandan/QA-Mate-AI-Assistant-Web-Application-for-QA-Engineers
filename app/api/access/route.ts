import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ACCESS_COOKIE, ACCESS_SECONDS, NOT_SET_UP, accessMode, checkPassword, createToken, isUnlocked } from "@/lib/access";
import { fail, readBody } from "@/lib/ai-api";

const schema = z.object({ password: z.string().min(1, "Enter the password.").max(200, "The password is too long.") });

// Bar bar bhul password dile kichukkhon bondho (ek server instance er jonno)
const MAX_TRIES = 10;
const WAIT_MS = 10 * 60 * 1000;
const tries = new Map<string, { count: number; until: number }>();

export function GET(request: NextRequest) {
  return NextResponse.json({ mode: accessMode(), unlocked: isUnlocked(request.cookies.get(ACCESS_COOKIE)?.value) });
}

export async function POST(request: NextRequest) {
  const body = await readBody(request, schema);
  if (body instanceof Response) return body;
  if (accessMode() === "blocked") return fail(NOT_SET_UP, 503);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const seen = tries.get(ip);
  const record = seen && seen.until > Date.now() ? seen : { count: 0, until: Date.now() + WAIT_MS };
  if (record.count >= MAX_TRIES) return fail("Too many wrong attempts. Please try again in 10 minutes.", 429);

  if (accessMode() === "password" && !checkPassword(body.password)) {
    tries.set(ip, { ...record, count: record.count + 1 });
    await new Promise((resolve) => setTimeout(resolve, 700));
    return fail("Wrong password.", 401);
  }

  tries.delete(ip);
  const response = NextResponse.json({ unlocked: true });
  response.cookies.set(ACCESS_COOKIE, createToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: ACCESS_SECONDS,
    path: "/",
  });
  return response;
}

export function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.delete(ACCESS_COOKIE);
  return response;
}
