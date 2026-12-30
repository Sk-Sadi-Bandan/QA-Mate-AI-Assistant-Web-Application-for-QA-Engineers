import { z } from "zod";
import { PRIORITIES } from "./testcase";

export const CHECKLIST_TYPES = ["Smoke", "Sanity", "Regression", "Functional", "UI/UX"] as const;
export const CHECKLIST_KEY = "qa-mate:checklist";

export const checklistRequestSchema = z.object({
  requirement: z
    .string()
    .trim()
    .min(10, "Please describe the feature in more detail (at least 10 characters).")
    .max(10000, "Keep the description within 10,000 characters."),
  moduleName: z.string().trim().max(100).default(""),
  type: z.enum(CHECKLIST_TYPES),
});

/** Gemini je format e uttor dibe */
export const checklistAiSchema = z.object({
  items: z.array(z.object({ section: z.string(), check: z.string(), priority: z.enum(PRIORITIES) })),
});

export const checklistItemSchema = z.object({
  id: z.string().max(50),
  section: z.string().max(300),
  check: z.string().max(2000),
  priority: z.enum(PRIORITIES),
});

export const checklistExportSchema = z.object({
  format: z.enum(["xlsx", "csv"]),
  items: z.array(checklistItemSchema).min(1).max(500),
});

export type ChecklistItem = z.infer<typeof checklistItemSchema>;
