import { z } from "zod";
import type { ChecklistItem } from "./checklist";
import { PRIORITIES, type TestCase } from "./testcase";

export const STATUSES = ["Not Run", "Pass", "Fail", "Blocked"] as const;
export const RUN_KEY = "qa-mate:run";
export const MAX_RUN_ITEMS = 500;
export const MAX_QUESTIONS = 20;

export const runItemSchema = z.object({
  id: z.string().max(50),
  group: z.string().max(300),
  title: z.string().max(2000),
  details: z.string().max(25000),
  expected: z.string().max(5000),
  priority: z.enum(PRIORITIES),
  status: z.enum(STATUSES),
  note: z.string().max(5000),
});

export const runSchema = z.object({
  name: z.string().max(200),
  environment: z.string().max(300),
  build: z.string().max(100),
  tester: z.string().max(100),
  startedAt: z.string().max(40),
  summary: z.string().max(10000),
  /** summary lekhar somoy result ki chilo */
  summaryFor: z.string().max(20000),
  /** true: AI lekha, hat dewa hoyni; false: tester nije bodleche */
  summaryAuto: z.boolean().optional(),
  items: z.array(runItemSchema).min(1).max(MAX_RUN_ITEMS),
  /** notun gulo age; purono run e na thakte pare */
  qa: z
    .array(z.object({ id: z.string().max(50), question: z.string().max(1000), answer: z.string().max(5000) }))
    .max(MAX_QUESTIONS)
    .optional(),
});

export const summaryRequestSchema = z.object({ run: runSchema });
export const askRequestSchema = z.object({
  run: runSchema,
  question: z.string().trim().min(3, "Write a question first.").max(1000, "Keep the question within 1,000 characters."),
});
export const answerAiSchema = z.object({ answer: z.string() });
export const summaryAiSchema = z.object({
  overview: z.string(),
  risks: z.array(z.string()),
  recommendation: z.string(),
});

export type RunItem = z.infer<typeof runItemSchema>;
export type Run = z.infer<typeof runSchema>;
export type Status = RunItem["status"];

export function countRun(items: RunItem[]) {
  const count = (status: Status) => items.filter((item) => item.status === status).length;
  const total = items.length;
  const pass = count("Pass");
  const fail = count("Fail");
  const blocked = count("Blocked");
  const executed = pass + fail + blocked;
  const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
  return {
    total,
    pass,
    fail,
    blocked,
    notRun: total - executed,
    executed,
    progress: percent(executed, total),
    passRate: percent(pass, executed),
  };
}

/** note bodlaleo dhora porar jonno choto hash */
const hash = (text: string) => [...text].reduce((value, char) => (value * 31 + char.charCodeAt(0)) | 0, 7).toString(36);

export const resultSignature = (items: RunItem[]) =>
  items.map((item) => `${item.id}:${item.status}${item.note ? `:${hash(item.note)}` : ""}`).join(",");

const emptyRun = (name: string, items: RunItem[]): Run => ({
  name,
  environment: "",
  build: "",
  tester: "",
  startedAt: new Date().toISOString(),
  summary: "",
  summaryFor: "",
  items: items.slice(0, MAX_RUN_ITEMS),
});

export function runFromTestCases(testCases: TestCase[]): Run {
  return emptyRun(
    "Test case run",
    testCases.map((testCase) => ({
      id: testCase.id,
      group: testCase.type,
      title: testCase.title,
      details: [
        testCase.preconditions && `Preconditions:\n${testCase.preconditions}`,
        testCase.steps && `Steps:\n${testCase.steps}`,
        testCase.testData && `Test data:\n${testCase.testData}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      expected: testCase.expectedResult,
      priority: testCase.priority,
      status: "Not Run",
      note: "",
    })),
  );
}

export function runFromChecklist(items: ChecklistItem[]): Run {
  return emptyRun(
    "Checklist run",
    items
      .filter((item) => item.check.trim())
      .map((item) => ({
        id: item.id,
        group: item.section,
        title: item.check,
        details: "",
        expected: "",
        priority: item.priority,
        status: "Not Run",
        note: "",
      })),
  );
}

export function reportText(run: Run): string {
  const c = countRun(run.items);
  const list = (heading: string, statuses: Status[]) => {
    const items = run.items.filter((item) => statuses.includes(item.status));
    if (items.length === 0) return "";
    const lines = items.map(
      (item) => `- [${item.status}] ${item.id} (${item.priority}) ${item.title}${item.note ? `: ${item.note}` : ""}`,
    );
    return `${heading}:\n${lines.join("\n")}`;
  };
  return [
    `Test Report: ${run.name}`,
    [
      `Date: ${run.startedAt.slice(0, 10)}`,
      run.build && `Build: ${run.build}`,
      run.environment && `Environment: ${run.environment}`,
      run.tester && `Tester: ${run.tester}`,
    ]
      .filter(Boolean)
      .join("\n"),
    `Total: ${c.total}\nPassed: ${c.pass}\nFailed: ${c.fail}\nBlocked: ${c.blocked}\nNot Run: ${c.notRun}\nExecuted: ${c.progress}%\nPass rate: ${c.passRate}% of executed`,
    list("Failed and blocked", ["Fail", "Blocked"]),
    list("Passed", ["Pass"]),
    list("Not run", ["Not Run"]),
    run.summary && `Summary:\n${run.summary}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
