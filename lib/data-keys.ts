import { z } from "zod";

/** browser ar database, duto jaygatei ei name e data thake */
export const DATA_NAMES = {
  "qa-mate:test-cases": "Test cases",
  "qa-mate:checklist": "Checklist",
  "qa-mate:bug-report": "Bug report",
  "qa-mate:analysis": "Screenshot analysis",
  "qa-mate:run": "Test run",
  "qa-mate:field-data": "Field test data",
  "qa-mate:chat": "Chat",
  "qa-mate:run-history": "Test run history",
  "qa-mate:bug-history": "Bug report history",
} as const;

export type DataKey = keyof typeof DATA_NAMES;
export const DATA_KEYS = Object.keys(DATA_NAMES) as DataKey[];

/** Vercel ek request e 4.5 MB porjonto ney, tai er niche */
export const MAX_DATA_LENGTH = 1_500_000;

const isJson = (text: string) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
};

/** value holo JSON string; muche fela hole "null" */
export const saveSchema = z.object({
  key: z.enum(DATA_KEYS as [DataKey, ...DataKey[]]),
  value: z.string().max(MAX_DATA_LENGTH, "This item is too large to save in the database.").refine(isJson, "Invalid data."),
});
