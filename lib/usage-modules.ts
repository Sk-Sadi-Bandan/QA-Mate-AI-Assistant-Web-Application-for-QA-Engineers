import type { MODULES } from "@/lib/modules";

/** Billing page e module gulor order */
export const USAGE_MODULES = ["testCases", "bugReport", "screenshot", "imageTools", "checklist", "execution", "testData", "chat"] as const;

export type UsageModule = (typeof USAGE_MODULES)[number] & keyof typeof MODULES;

/** Kon AI route kon module er */
export const AI_ROUTES: Record<string, UsageModule> = {
  "/api/generate": "testCases",
  "/api/bug-report": "bugReport",
  "/api/analyze": "screenshot",
  "/api/image": "imageTools",
  "/api/checklist": "checklist",
  "/api/run/summary": "execution",
  "/api/run/ask": "execution",
  "/api/test-data": "testData",
  "/api/chat": "chat",
};
