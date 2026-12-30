import { z } from "zod";

export const DATA_CATEGORIES = ["Valid", "Invalid", "Boundary", "Edge", "Special characters"] as const;
export const FIELD_DATA_KEY = "qa-mate:field-data";
export const MAX_VALUE_LENGTH = 10000;

export const dataRequestSchema = z.object({
  field: z.string().trim().min(2, "Enter the field name.").max(100),
  rules: z.string().trim().max(3000, "Keep the rules within 3,000 characters.").default(""),
  categories: z.array(z.enum(DATA_CATEGORIES)).min(1, "Select at least one category."),
});

/** Gemini je format e uttor dibe. Lomba value app nije banay, AI er gonona bhul hoy. */
export const dataAiSchema = z.object({
  items: z.array(
    z.object({
      category: z.enum(DATA_CATEGORIES),
      value: z.string(),
      targetLength: z.number().int(),
      suffix: z.string(),
      description: z.string(),
      expected: z.enum(["Accept", "Reject"]),
    }),
  ),
});

export type DataItem = {
  category: (typeof DATA_CATEGORIES)[number];
  value: string;
  description: string;
  expected: "Accept" | "Reject";
};

export const charCount = (text: string) => Array.from(text).length;

/** targetLength dile pattern repeat kore thik oto character banay (sheshe suffix soho) */
export function buildValue(pattern: string, targetLength: number, suffix: string) {
  if (targetLength <= 0) return pattern.slice(0, MAX_VALUE_LENGTH);
  const length = Math.min(targetLength, MAX_VALUE_LENGTH);
  const ending = Array.from(suffix);
  const fill = Array.from(pattern || "a");
  const bodyLength = Math.max(0, length - ending.length);
  const body = Array.from({ length: bodyLength }, (_, i) => fill[i % fill.length]);
  return [...body, ...ending].slice(0, length).join("");
}

export const tableExportSchema = z
  .object({
    format: z.enum(["xlsx", "csv"]),
    columns: z.array(z.string().max(60)).min(1).max(20),
    rows: z.array(z.array(z.string().max(MAX_VALUE_LENGTH))).min(1).max(1000),
  })
  .refine((body) => body.rows.every((row) => row.length === body.columns.length), {
    message: "Every row must match the columns.",
  });
