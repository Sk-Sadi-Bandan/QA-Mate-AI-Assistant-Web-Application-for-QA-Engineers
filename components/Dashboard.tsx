"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import Icon, { type IconName } from "@/components/Icon";
import ModuleHeader from "@/components/ModuleHeader";
import { summarize, type Summary } from "@/lib/dashboard";
import { MODULES } from "@/lib/modules";
import type { RunItem } from "@/lib/run";

const FAILED_SHOWN = 5;

// rong chara-o chinno ar naam diye bujha jay. board = kalo board er upor, light = shada card er upor
const RESULTS = [
  { key: "pass", label: "Pass", mark: "✓", board: "bg-green-500 text-slate-950", light: "bg-green-600 text-white", bar: "bg-green-600" },
  { key: "fail", label: "Fail", mark: "✕", board: "bg-red-500 text-white", light: "bg-red-600 text-white", bar: "bg-red-600" },
  { key: "blocked", label: "Blocked", mark: "!", board: "bg-amber-400 text-slate-950", light: "bg-amber-500 text-slate-950", bar: "bg-amber-500" },
  { key: "notRun", label: "Not Run", mark: "–", board: "bg-slate-700 text-slate-300", light: "bg-slate-200 text-slate-700", bar: "bg-slate-300" },
] as const;

const resultOf = (status: RunItem["status"]) => RESULTS.find((result) => result.label === status) ?? RESULTS[3];

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

const panel = "min-w-0 rounded-xl border border-slate-200 bg-white p-5";
const boardButton = "rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-indigo-100";
const boardLink = "rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800";

function Mark({ result, tone = "light" }: { result: (typeof RESULTS)[number]; tone?: "light" | "board" }) {
  return (
    <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${result[tone]}`}>
      {result.mark}
    </span>
  );
}

/** Proti ta test ek ta ghor: ek nojore bujha jay run er obostha */
function RunBoard({ summary }: { summary: Summary }) {
  const [active, setActive] = useState<RunItem | null>(null);
  const { run, counts } = summary;
  if (!run || !counts) return null;

  // onek test hole ghor chhoto
  const size = run.items.length > 120 ? "size-5 text-[10px]" : "size-7 text-xs";

  return (
    <section className="rounded-2xl bg-slate-900 p-5 text-slate-300 md:p-7">
      <div className="flex flex-wrap items-start gap-3">
        <div className="mr-auto min-w-0">
          <h2 className="break-words text-xl font-semibold text-white">{run.name || "Current test run"}</h2>
          <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-400">
            <span>{run.startedAt.slice(0, 10)}</span>
            {run.build && <span>Build {run.build}</span>}
            {run.environment && <span>{run.environment}</span>}
            {run.tester && <span>Tester: {run.tester}</span>}
          </p>
        </div>
        <Link href={MODULES.execution.href} className={boardButton}>Open Test Execution</Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[13rem_1fr]">
        <div>
          <p className={`font-bold tracking-tight text-white ${counts.executed ? "text-6xl" : "text-3xl"}`}>
            {counts.executed ? `${counts.passRate}%` : "Not started"}
          </p>
          <p className="mt-1 text-sm">
            {counts.executed ? `Pass rate: ${counts.pass} of ${counts.executed} passed` : "Nothing executed yet"}
          </p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-700">
            <div className="h-full rounded-full bg-indigo-400" style={{ width: `${counts.progress}%` }} />
          </div>
          <p className="mt-2 text-sm">{counts.progress}% done, {counts.executed} of {counts.total} executed</p>
        </div>

        <div className="min-w-0">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {RESULTS.map((result) => (
              <li key={result.key} className="flex items-center gap-2">
                <Mark result={result} tone="board" />
                {result.label} <span className="font-semibold text-white">{counts[result.key]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-1.5" onMouseLeave={() => setActive(null)}>
            {run.items.map((item) => {
              const result = resultOf(item.status);
              const label = `${item.id} ${item.status}: ${item.title || "(no title)"}`;

              return (
                <span
                  key={item.id}
                  role="img"
                  aria-label={label}
                  title={label}
                  onMouseEnter={() => setActive(item)}
                  onClick={() => setActive(item)}
                  className={`flex items-center justify-center rounded-md font-bold ${size} ${result.board} ${active?.id === item.id ? "ring-2 ring-white" : ""}`}
                >
                  {result.mark}
                </span>
              );
            })}
          </div>
          <p className="mt-3 truncate text-sm text-slate-400">
            {active ? `${active.id} ${active.status}: ${active.title || "(no title)"}` : "Each square is one test. Point at a square to see it."}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Run na thakle khali board: porer kaj ta dekhay */
function EmptyBoard({ empty }: { empty: boolean }) {
  return (
    <section className="rounded-2xl bg-slate-900 p-6 text-slate-300 md:p-8">
      <div aria-hidden="true" className="flex h-7 flex-wrap gap-1.5 overflow-hidden">
        {Array.from({ length: 40 }, (_, index) => (
          <span key={index} className="size-7 rounded-md border border-dashed border-slate-700" />
        ))}
      </div>
      <h2 className="mt-5 text-xl font-semibold text-white">{empty ? "No saved work yet" : "No test run yet"}</h2>
      <p className="mt-1 text-sm text-slate-400">
        {empty
          ? "Create test cases or a checklist, run them, and the results will appear here."
          : "Start a run from your test cases or checklist to see the results here."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={MODULES.testCases.href} className={boardButton}>{empty ? "Create test cases" : "Go to test cases"}</Link>
        <Link href={MODULES.checklist.href} className={boardLink}>{empty ? "Create a checklist" : "Go to checklist"}</Link>
      </div>
    </section>
  );
}

function Attention({ items }: { items: RunItem[] }) {
  return (
    <section className={panel}>
      <h2 className="font-semibold">Needs attention ({items.length})</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">No failed or blocked tests.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {items.slice(0, FAILED_SHOWN).map((item) => {
            const result = resultOf(item.status);

            return (
              <li key={item.id} className="flex gap-3 py-2.5 text-sm">
                <span className="mt-0.5"><Mark result={result} /></span>
                <div className="min-w-0">
                  <p className="break-words font-medium">{item.title || "(no title)"}</p>
                  <p className="flex flex-wrap gap-x-3 text-xs text-slate-500">
                    <span>{item.status}</span>
                    <span>{item.id}</span>
                    <span>{item.priority} priority</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {items.length > FAILED_SHOWN && (
        <p className="mt-2 text-xs text-slate-500">And {items.length - FAILED_SHOWN} more. Open Test Execution to see them all.</p>
      )}
    </section>
  );
}

function Groups({ groups }: { groups: Summary["runGroups"] }) {
  return (
    <section className={panel}>
      <h2 className="font-semibold">Results by group</h2>
      <ul className="mt-3 space-y-4">
        {groups.map((group) => {
          const shown = RESULTS.filter((result) => group[result.key]);

          return (
            <li key={group.name} className="text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 break-words font-medium">{group.name}</span>
                <span className="shrink-0 text-xs text-slate-500">{group.total} test(s)</span>
              </div>
              <div aria-hidden="true" className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full">
                {shown.map((result) => (
                  <span key={result.key} className={result.bar} style={{ flexGrow: group[result.key] }} title={`${result.label}: ${group[result.key]}`} />
                ))}
              </div>
              <p className="mt-1.5 flex flex-wrap gap-x-4 text-xs text-slate-500">
                {shown.map((result) => (
                  <span key={result.key}>{result.label} {group[result.key]}</span>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Ekta series, tai ek rong; songkhya bar er pashe lekha */
function Bars({ title, data }: { title: string; data: { name: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((item) => item.count));

  return (
    <div>
      <h3 className="text-sm text-slate-500">{title}</h3>
      <ul className="mt-2 space-y-2 text-sm">
        {data.map((item) => (
          <li key={item.name} className="flex items-center gap-3" title={`${item.name}: ${item.count}`}>
            <span className="w-16 shrink-0">{item.name}</span>
            <span className="h-2 flex-1 rounded-full bg-slate-100">
              <span className="block h-full rounded-full bg-indigo-600" style={{ width: `${(item.count / max) * 100}%` }} />
            </span>
            <span className="w-7 shrink-0 text-right font-semibold tabular-nums">{item.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TestCases({ summary }: { summary: Summary }) {
  return (
    <section className={`${panel} flex flex-col`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Test cases</h2>
        <Link href={MODULES.testCases.href} className="text-sm font-medium text-indigo-600 hover:underline">Open</Link>
      </div>
      {summary.testCases === 0 ? (
        <p className="mt-2 text-sm text-slate-500">No test cases yet. Create them in the Test Case Generator.</p>
      ) : (
        <>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold">{summary.testCases}</span>
            <span className="text-sm text-slate-500">saved, {summary.highPriority} high priority</span>
          </p>
          <div className="mt-5 flex flex-1 flex-col justify-around gap-5">
            <Bars title="By type" data={summary.byType} />
            <Bars title="By priority" data={summary.byPriority} />
          </div>
        </>
      )}
    </section>
  );
}

const SEVERITY_CHIP: Record<string, string> = {
  Critical: "bg-red-100 text-red-800",
  Major: "bg-orange-100 text-orange-800",
  Minor: "bg-amber-100 text-amber-800",
  Trivial: "bg-slate-100 text-slate-700",
};

const chip = "rounded-full px-2.5 py-0.5 text-xs font-medium";
const tile = "flex h-full min-w-0 flex-col rounded-xl border p-4 transition-shadow hover:shadow-md";

const plural = (count: number, word: string) => `${word}${count === 1 ? "" : "s"}`;

/** Songkhya-wala module er ghor. Kichu save na thakle ki korte hobe seta bole */
function CountTile({
  module,
  count,
  unit,
  action,
  tone,
  saved = count > 0,
  children,
}: {
  module: { name: string; icon: IconName; href: string };
  count: number;
  unit: string;
  action: string;
  tone: { tile: string; icon: string };
  saved?: boolean;
  children?: ReactNode;
}) {
  return (
    <Link href={module.href} className={`${tile} ${saved ? tone.tile : "border-dashed border-slate-300"}`}>
      <span className="flex items-center gap-2.5">
        <span className={`shrink-0 rounded-lg p-2 ${saved ? tone.icon : "bg-slate-100 text-slate-400"}`}>
          <Icon name={module.icon} />
        </span>
        <span className="min-w-0 text-sm font-medium text-slate-700">{module.name}</span>
      </span>
      {saved ? (
        <>
          <span className="mt-3 flex flex-wrap items-baseline gap-x-2">
            <span className="text-3xl font-bold">{count}</span>
            <span className="text-sm text-slate-600">{unit}</span>
          </span>
          <span className="mt-1 block min-w-0 text-xs text-slate-600">{children}</span>
        </>
      ) : (
        <>
          <span className="mt-3 block text-sm text-slate-500">Nothing saved yet</span>
          <span className="mt-1 block text-sm font-semibold text-indigo-600">{action}</span>
        </>
      )}
    </Link>
  );
}

function BugTile({ bugReport }: { bugReport: Summary["bugReport"] }) {
  const { name, icon, href } = MODULES.bugReport;

  return (
    <Link href={href} className={`${tile} ${bugReport ? "border-slate-200 bg-slate-50" : "border-dashed border-slate-300"}`}>
      <span className="flex items-center gap-2.5">
        <span className={`shrink-0 rounded-lg p-2 ${bugReport ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"}`}>
          <Icon name={icon} />
        </span>
        <span className="min-w-0 text-sm font-medium text-slate-700">{name}</span>
      </span>
      {bugReport ? (
        <>
          <span className="mt-3 line-clamp-2 break-words font-semibold">{bugReport.title || "(no title)"}</span>
          <span className="mt-2 flex flex-wrap gap-2">
            <span className={`${chip} ${SEVERITY_CHIP[bugReport.severity] ?? SEVERITY_CHIP.Trivial}`}>{bugReport.severity} severity</span>
            <span className={`${chip} border border-slate-300 bg-white text-slate-700`}>{bugReport.priority} priority</span>
          </span>
        </>
      ) : (
        <>
          <span className="mt-3 block text-sm text-slate-500">Nothing saved yet</span>
          <span className="mt-1 block text-sm font-semibold text-indigo-600">Write a bug report</span>
        </>
      )}
    </Link>
  );
}

function SavedWork({ summary }: { summary: Summary }) {
  const { checklist, checklistHigh, bugReport, findings, bySeverity, fieldData, questions, lastQuestion } = summary;

  return (
    <section className={`${panel} flex flex-col`}>
      <h2 className="font-semibold">Other saved work</h2>
      <div className="mt-3 grid flex-1 gap-3 sm:grid-cols-2 sm:grid-rows-[auto_1fr_1fr]">
        <div className="min-w-0 sm:col-span-2">
          <BugTile bugReport={bugReport} />
        </div>
        <CountTile
          module={MODULES.checklist}
          count={checklist}
          unit={plural(checklist, "check")}
          action="Create a checklist"
          tone={{ tile: "border-indigo-100 bg-indigo-50", icon: "bg-indigo-600 text-white" }}
        >
          {checklistHigh} high priority
        </CountTile>
        <CountTile
          module={MODULES.screenshot}
          count={findings ?? 0}
          saved={findings !== null}
          unit={plural(findings ?? 0, "finding")}
          action="Analyze a screenshot"
          tone={{ tile: "border-violet-100 bg-violet-50", icon: "bg-violet-600 text-white" }}
        >
          <span className="flex flex-wrap gap-1.5">
            {findings === 0 && "No problems found"}
            {bySeverity.map((item) => (
              <span key={item.name} className={`${chip} ${SEVERITY_CHIP[item.name]}`}>{item.count} {item.name}</span>
            ))}
          </span>
        </CountTile>
        <CountTile
          module={MODULES.testData}
          count={fieldData?.count ?? 0}
          unit={plural(fieldData?.count ?? 0, "value")}
          action="Generate test data"
          tone={{ tile: "border-teal-100 bg-teal-50", icon: "bg-teal-700 text-white" }}
        >
          <span className="line-clamp-2 break-words">For the field: {fieldData?.field}</span>
        </CountTile>
        <CountTile
          module={MODULES.chat}
          count={questions}
          unit={`${plural(questions, "question")} asked`}
          action="Ask a question"
          tone={{ tile: "border-sky-100 bg-sky-50", icon: "bg-sky-700 text-white" }}
        >
          <span className="line-clamp-2 break-words">Last: {lastQuestion}</span>
        </CountTile>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => setSummary(summarize(read)), []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ModuleHeader id="dashboard" description="An overview of your saved testing work." />
        {summary && !summary.empty && (
          <div className="flex flex-wrap gap-2">
            <Link href={MODULES.testCases.href} className="button-primary">New test cases</Link>
            <Link href={MODULES.bugReport.href} className="button">Write a bug report</Link>
          </div>
        )}
      </div>

      {summary && (summary.run ? <RunBoard summary={summary} /> : <EmptyBoard empty={summary.empty} />)}

      {summary?.run && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Attention items={summary.attention} />
          <Groups groups={summary.runGroups} />
        </div>
      )}

      {summary && !summary.empty && (
        <div className="grid gap-5 lg:grid-cols-2">
          <TestCases summary={summary} />
          <SavedWork summary={summary} />
        </div>
      )}
    </div>
  );
}
