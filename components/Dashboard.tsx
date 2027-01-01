"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import Icon, { type IconName } from "@/components/Icon";
import ModuleHeader from "@/components/ModuleHeader";
import ModuleReports from "@/components/ModuleReports";
import { Mark, RESULTS, SEVERITY_CHIP, chip, resultOf } from "@/components/results";
import { summarize, type Summary } from "@/lib/dashboard";
import { formatDate } from "@/lib/history";
import { MODULES } from "@/lib/modules";
import type { RunItem } from "@/lib/run";

const FAILED_SHOWN = 5;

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

/** Ager run gulor pass rate, purono theke notun */
function Trend({ data }: { data: Summary["trend"] }) {
  return (
    <section className={panel}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Pass rate over the last {data.length} runs</h2>
        <Link href={MODULES.history.href} className="text-sm font-medium text-indigo-600 hover:underline">Open History</Link>
      </div>
      <div className="mt-6 flex gap-2">
        <div aria-hidden="true" className="flex h-32 flex-col justify-between pt-0 text-right text-[10px] leading-none text-slate-400">
          <span>100%</span>
          <span>50%</span>
          <span>0%</span>
        </div>
        <ol className="relative flex min-w-0 flex-1 gap-1 before:absolute before:inset-x-0 before:top-32 before:border-t before:border-slate-300 sm:gap-3">
          {data.map((run) => {
            const label = `${formatDate(run.startedAt)}: ${run.passRate}% pass rate, ${run.pass} of ${run.executed} passed${run.build ? `, build ${run.build}` : ""}`;

            return (
              <li key={run.startedAt} className="min-w-0 max-w-16 flex-1 text-center" title={label} aria-label={label}>
                <div className="relative flex h-32 items-end justify-center">
                  <span className="w-full max-w-8 rounded-t bg-indigo-600" style={{ height: `${run.passRate}%` }} />
                  <span className="absolute text-[9px] font-semibold sm:text-xs" style={{ bottom: `calc(${run.passRate}% + 2px)` }}>{run.passRate}%</span>
                </div>
                <span className="mt-1 block text-[10px] leading-tight text-slate-500">{formatDate(run.startedAt, false)}</span>
              </li>
            );
          })}
        </ol>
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
    <section className={panel}>
      <h2 className="font-semibold">Saved work</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <CountTile
          module={MODULES.testCases}
          count={summary.testCases}
          unit={plural(summary.testCases, "test case")}
          action="Create test cases"
          tone={{ tile: "border-indigo-100 bg-indigo-50", icon: "bg-indigo-600 text-white" }}
        >
          {summary.highPriority} high priority
        </CountTile>
        <CountTile
          module={MODULES.checklist}
          count={checklist}
          unit={plural(checklist, "check")}
          action="Create a checklist"
          tone={{ tile: "border-blue-100 bg-blue-50", icon: "bg-blue-700 text-white" }}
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
        <BugTile bugReport={bugReport} />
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

      {summary && summary.trend.length > 1 && <Trend data={summary.trend} />}

      {summary?.run && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Attention items={summary.attention} />
          <Groups groups={summary.runGroups} />
        </div>
      )}

      {summary && !summary.empty && (
        <>
          <SavedWork summary={summary} />
          <ModuleReports summary={summary} />
        </>
      )}
    </div>
  );
}
