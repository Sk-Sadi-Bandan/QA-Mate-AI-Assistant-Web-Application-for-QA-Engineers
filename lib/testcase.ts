import { z } from "zod";

export const CASE_TYPES = ["Positive", "Negative", "Boundary", "Corner"] as const;
export const PRIORITIES = ["High", "Medium", "Low"] as const;
export const COUNTS = [10, 20, 30] as const;

export const requestSchema = z.object({
  requirement: z
    .string()
    .trim()
    .min(10, "Please describe the requirement in more detail (at least 10 characters).")
    .max(10000, "Keep the requirement within 10,000 characters."),
  moduleName: z.string().trim().max(100).default(""),
  types: z.array(z.enum(CASE_TYPES)).min(1, "Select at least one test type."),
  count: z.union([z.literal(10), z.literal(20), z.literal(30)]),
});

/** Gemini je format e uttor dibe */
export const aiResponseSchema = z.object({
  testCases: z.array(
    z.object({
      title: z.string(),
      type: z.enum(CASE_TYPES),
      priority: z.enum(PRIORITIES),
      preconditions: z.string(),
      steps: z.array(z.string()),
      testData: z.string(),
      expectedResult: z.string(),
    }),
  ),
});

export const testCaseSchema = z.object({
  id: z.string().max(50),
  title: z.string().max(2000),
  type: z.enum(CASE_TYPES),
  priority: z.enum(PRIORITIES),
  preconditions: z.string().max(5000),
  steps: z.string().max(10000),
  testData: z.string().max(5000),
  expectedResult: z.string().max(5000),
});

export const exportSchema = z.object({
  format: z.enum(["xlsx", "csv"]),
  testCases: z.array(testCaseSchema).min(1).max(500),
});

export type TestCase = z.infer<typeof testCaseSchema>;
