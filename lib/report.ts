import { z } from "zod";

export const SEVERITIES = ["Critical", "Major", "Minor", "Trivial"] as const;
export const REPORT_PRIORITIES = ["High", "Medium", "Low"] as const;
export const FINDING_CATEGORIES = [
  "Layout",
  "Alignment",
  "Text",
  "Color",
  "Missing element",
  "Usability",
  "Other",
] as const;

export const MAX_IMAGES = 3;
/** base64 characters per image, about 1.5 MB */
const MAX_IMAGE_CHARS = 2_000_000;

export const imageSchema = z.object({
  mimeType: z.literal("image/jpeg"),
  data: z.string().min(1).max(MAX_IMAGE_CHARS, "The image is too large. Try a smaller screenshot."),
});

export const bugRequestSchema = z
  .object({
    notes: z.string().trim().max(5000, "Keep the notes within 5,000 characters.").default(""),
    environment: z.string().trim().max(300).default(""),
    images: z.array(imageSchema).max(MAX_IMAGES).default([]),
  })
  .refine((body) => body.notes.length >= 5 || body.images.length > 0, {
    message: "Write a short note or add a screenshot.",
  });

export const bugReportSchema = z.object({
  title: z.string(),
  severity: z.enum(SEVERITIES),
  priority: z.enum(REPORT_PRIORITIES),
  environment: z.string(),
  preconditions: z.string(),
  steps: z.array(z.string()),
  expectedResult: z.string(),
  actualResult: z.string(),
  missingInfo: z.array(z.string()),
});

export const analyzeRequestSchema = z
  .object({
    mode: z.enum(["inspect", "compare"]),
    context: z.string().trim().max(2000, "Keep the context within 2,000 characters.").default(""),
    images: z.array(imageSchema).min(1, "Add a screenshot first.").max(2),
  })
  .refine((body) => body.mode !== "compare" || body.images.length === 2, {
    message: "Add both the design and the actual screenshot.",
  });

export const analysisSchema = z.object({
  screenSummary: z.string(),
  findings: z.array(
    z.object({
      title: z.string(),
      location: z.string(),
      category: z.enum(FINDING_CATEGORIES),
      severity: z.enum(SEVERITIES),
      description: z.string(),
      suggestion: z.string(),
    }),
  ),
});

export type ImageInput = z.infer<typeof imageSchema>;
export type BugReport = Omit<z.infer<typeof bugReportSchema>, "steps"> & { steps: string };
export type Analysis = z.infer<typeof analysisSchema>;
export type Finding = Analysis["findings"][number];

export function reportToText(report: BugReport): string {
  return [
    `# ${report.title}`,
    `Severity: ${report.severity}\nPriority: ${report.priority}`,
    report.environment && `## Environment\n${report.environment}`,
    report.preconditions && `## Preconditions\n${report.preconditions}`,
    `## Steps to Reproduce\n${report.steps}`,
    `## Expected Result\n${report.expectedResult}`,
    `## Actual Result\n${report.actualResult}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function findingToText(finding: Finding): string {
  return [
    `${finding.title} [${finding.severity} | ${finding.category}]`,
    `Location: ${finding.location}`,
    finding.description,
    `Suggestion: ${finding.suggestion}`,
  ].join("\n");
}
