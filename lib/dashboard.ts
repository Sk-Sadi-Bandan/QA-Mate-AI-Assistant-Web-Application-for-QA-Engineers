import { CHAT_KEY, type ChatMessage } from "./chat";
import { CHECKLIST_KEY, type ChecklistItem } from "./checklist";
import { BUG_HISTORY_KEY, RUN_HISTORY_KEY, type SavedRun } from "./history";
import type { Analysis, BugReport } from "./report";
import { SEVERITIES } from "./report";
import { RUN_KEY, countRun, type Run } from "./run";
import { FIELD_DATA_KEY, type DataItem } from "./test-data";
import { CASE_TYPES, PRIORITIES, type TestCase } from "./testcase";

/** Save thaka data theke dashboard er hisab. read() key er JSON ferot dey. */
export function summarize(read: (key: string) => unknown) {
  const list = <T>(value: unknown) => (Array.isArray(value) ? (value as T[]) : []);

  const testCases = list<TestCase>(read("qa-mate:test-cases"));
  const checklist = list<ChecklistItem>(read(CHECKLIST_KEY));
  const asked = list<ChatMessage>(read(CHAT_KEY)).filter((message) => message.role === "user");
  const questions = asked.length;
  const bugReport = read("qa-mate:bug-report") as BugReport | null;
  const analysis = read("qa-mate:analysis") as Analysis | null;
  const fieldData = read(FIELD_DATA_KEY) as { field: string; items: DataItem[] } | null;
  const saved = read(RUN_KEY) as Run | null;
  const run = saved && Array.isArray(saved.items) && saved.items.length ? saved : null;

  const savedRuns = list<SavedRun>(read(RUN_HISTORY_KEY)).filter((entry) => Array.isArray(entry?.run?.items));
  const hasHistory = savedRuns.length > 0 || list(read(BUG_HISTORY_KEY)).length > 0;
  // purono theke notun, shesh 10 ta run
  const trend = [...savedRuns.map((entry) => entry.run), ...(run ? [run] : [])]
    .map((item) => ({ startedAt: item.startedAt, name: item.name, build: item.build, ...countRun(item.items) }))
    .filter((item) => item.executed > 0)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .slice(-10);

  const countBy = <T>(items: T[], names: readonly string[], value: (item: T) => string) =>
    names.map((name) => ({ name, count: items.filter((item) => value(item) === name).length }));

  const findings = list<Analysis["findings"][number]>(analysis?.findings);
  const groups = [...new Set(run?.items.map((item) => item.group || "General"))];

  return {
    // module report e sob data dekhanor jonno
    data: {
      testCases,
      checklist,
      chat: list<ChatMessage>(read(CHAT_KEY)),
      analysis: analysis ? { screenSummary: analysis.screenSummary, findings } : null,
      fieldData: fieldData?.items?.length ? fieldData : null,
    },
    testCases: testCases.length,
    byType: countBy(testCases, CASE_TYPES, (item) => item.type),
    byPriority: countBy(testCases, PRIORITIES, (item) => item.priority),
    highPriority: testCases.filter((item) => item.priority === "High").length,
    checklist: checklist.length,
    checklistHigh: checklist.filter((item) => item.priority === "High").length,
    questions,
    lastQuestion: asked.at(-1)?.text ?? "",
    bugReport,
    findings: analysis ? findings.length : null,
    bySeverity: countBy(findings, SEVERITIES, (item) => item.severity).filter((item) => item.count),
    fieldData: fieldData?.items?.length ? { field: fieldData.field, count: fieldData.items.length } : null,
    trend,
    run,
    counts: run ? countRun(run.items) : null,
    runGroups: groups.map((name) => ({ name, ...countRun(run!.items.filter((item) => (item.group || "General") === name)) })),
    attention: run?.items.filter((item) => item.status === "Fail" || item.status === "Blocked") ?? [],
    empty: !testCases.length && !checklist.length && !questions && !bugReport && !analysis && !fieldData && !run && !hasHistory,
  };
}

export type Summary = ReturnType<typeof summarize>;
