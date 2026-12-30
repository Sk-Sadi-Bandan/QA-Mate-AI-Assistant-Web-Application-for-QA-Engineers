// Server side only: password check ar session cookie
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ACCESS_COOKIE = "qa-mate-access";
export const ACCESS_SECONDS = 7 * 24 * 60 * 60;

export const NOT_SET_UP = "The app password is not set up on the server, so features are locked. Add APP_PASSWORD and redeploy.";

const password = () => process.env.APP_PASSWORD?.trim() ?? "";

/** Password na dile: nijer computer e (npm run dev) khola, online e bondho */
export function accessMode(): "open" | "password" | "blocked" {
  if (password()) return "password";
  return process.env.NODE_ENV === "development" ? "open" : "blocked";
}

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

const sign = (expires: number) => createHmac("sha256", password()).update(`qa-mate:${expires}`).digest("hex");

export const checkPassword = (input: string) => password() !== "" && same(input.trim(), password());

export function createToken() {
  const expires = Date.now() + ACCESS_SECONDS * 1000;
  return `${expires}.${sign(expires)}`;
}

export function isUnlocked(token: string | undefined) {
  const mode = accessMode();
  if (mode !== "password") return mode === "open";
  const [expires, signature] = token?.split(".") ?? [];
  return Number(expires) > Date.now() && !!signature && same(signature, sign(Number(expires)));
}
