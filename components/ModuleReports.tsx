"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SEVERITY_CHIP, chip } from "@/components/results";
import type { Summary } from "@/lib/dashboard";
import { MODULES } from "@/lib/modules";

const quiet = `${chip} border border-slate-300 bg-white text-slate-700`;
const PRIORITY_CHIP: Record<string, string> = {
  High: `${chip} bg-indigo-600 text-white`,
  Medium: `${chip} bg-indigo-100 text-indigo-800`,
  Low: quiet,
};

const countBy = <T,>(items: T[], value: (item: T) => string) => {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(value(item), (counts.get(value(item)) ?? 0) + 1));
  return [...counts].map(([name, count]) => ({ name, count }));
};

/** Ekta series, tai ek rong; songkhya bar er pashe lekha */
function Bars({ title, data }: { title: string; data: { name: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((item) => item.count));

  return (
    <div className="min-w-0">
      <h3 className="text-sm text-slate-500">{title}</h3>
      <ul className="mt-2 space-y-2 text-sm">
        {data.map((item) => (
          <li key={item.name} className="flex items-center gap-3" title={`${item.name}: ${item.count}`}>
            <span className="w-24 shrink-0 truncate sm:w-32">{item.name}</span>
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

const Charts = ({ children }: { children: ReactNode }) => <div className="grid gap-5 md:grid-cols-2">{children}</div>;

/** Lomba list nijer vitore scroll kore, page lomba hoye jay na */
const Rows = ({ label, children }: { label: string; children: ReactNode }) => (
  <ul aria-label={label} tabIndex={0} className="max-h-[28rem] divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 px-3 text-sm">
    {children}
  </ul>
);

const Field = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="whitespace-pre-wrap break-words">{value}</dd>
    </div>
  ) : null;

function TestCaseReport({ summary }: { summary: Summary }) {
  return (
    <>
      <Charts>
        <Bars title="By type" data={summary.byType} />
        <Bars title="By priority" data={summary.byPriority} />
      </Charts>
      <Rows label="All test cases">
        {summary.data.testCases.map((item, index) => (
          <li key={`${item.id}-${index}`} className="py-3">
            <p className="break-words font-medium">{item.title || "(no title)"}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{item.id}</span>
              <span className={quiet}>{item.type}</span>
              <span className={PRIORITY_CHIP[item.priority] ?? quiet}>{item.priority}</span>
            </p>
            <details className="mt-1">
              <summary className="cursor-pointer text-xs font-medium text-indigo-700">Steps and expected result</summary>
              <dl className="mt-2 space-y-2 rounded-lg bg-slate-50 p-3">
                <Field label="Preconditions" value={item.preconditions} />
                <Field label="Steps" value={item.steps} />
                <Field label="Test data" value={item.testData} />
                <Field label="Expected result" value={item.expectedResult} />
              </dl>
            </details>
          </li>
        ))}
      </Rows>
    </>
  );
}

function ChecklistReport({ summary }: { summary: Summary }) {
  const items = summary.data.checklist;

  return (
    <>
      <Charts>
        <Bars title="By section" data={countBy(items, (item) => item.section || "General")} />
        <Bars title="By priority" data={countBy(items, (item) => item.priority)} />
      </Charts>
      <Rows label="All checklist items">
        {items.map((item, index) => (
          <li key={`${item.id}-${index}`} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
            <div className="min-w-0 flex-1 basis-48">
              <p className="break-words">{item.check || "(empty)"}</p>
              <p className="flex flex-wrap gap-x-3 text-xs text-slate-500">
                <span>{item.id}</span>
                <span>{item.section || "General"}</span>
              </p>
            </div>
            <span className={PRIORITY_CHIP[item.priority] ?? quiet}>{item.priority}</span>
          </li>
        ))}
      </Rows>
    </>
  );
}

function ScreenshotReport({ summary }: { summary: Summary }) {
  const findings = summary.data.analysis?.findings ?? [];

  return (
    <>
      {summary.data.analysis?.screenSummary && (
        <p className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm">{summary.data.analysis.screenSummary}</p>
      )}
      {findings.length === 0 ? (
        <p className="text-sm text-slate-500">No problems found.</p>
      ) : (
        <>
          <Charts>
            <Bars title="By severity" data={summary.bySeverity} />
            <Bars title="By category" data={countBy(findings, (item) => item.category)} />
          </Charts>
          <Rows label="All findings">
            {findings.map((item, index) => (
              <li key={index} className="space-y-1 py-3">
                <p className="break-words font-medium">{item.title}</p>
                <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className={`${chip} ${SEVERITY_CHIP[item.severity] ?? SEVERITY_CHIP.Trivial}`}>{item.severity}</span>
                  <span className={quiet}>{item.category}</span>
                  <span className="break-words">{item.location}</span>
                </p>
                <p className="whitespace-pre-wrap break-words">{item.description}</p>
                {item.suggestion && <p className="whitespace-pre-wrap break-words text-slate-600">Suggestion: {item.suggestion}</p>}
              </li>
            ))}
          </Rows>
        </>
      )}
    </>
  );
}

function BugReportView({ summary }: { summary: Summary }) {
  const report = summary.bugReport!;

  return (
    <div className="space-y-3 text-sm">
      <p className="break-words text-base font-semibold">{report.title || "(no title)"}</p>
      <p className="flex flex-wrap gap-2">
        <span className={`${chip} ${SEVERITY_CHIP[report.severity] ?? SEVERITY_CHIP.Trivial}`}>{report.severity} severity</span>
        <span className={quiet}>{report.priority} priority</span>
      </p>
      <dl className="space-y-3 rounded-lg border border-slate-200 p-3">
        <Field label="Environment" value={report.environment} />
        <Field label="Preconditions" value={report.preconditions} />
        <Field label="Steps to reproduce" value={report.steps} />
        <Field label="Expected result" value={report.expectedResult} />
        <Field label="Actual result" value={report.actualResult} />
        <Field label="Missing information" value={report.missingInfo?.join("\n")} />
      </dl>
    </div>
  );
}

function TestDataReport({ summary }: { summary: Summary }) {
  const items = summary.data.fieldData?.items ?? [];

  return (
    <>
      <p className="break-words text-sm">
        Field: <span className="font-semibold">{summary.data.fieldData?.field}</span>
      </p>
      <Charts>
        <Bars title="By category" data={countBy(items, (item) => item.category)} />
        <Bars title="By expected result" data={countBy(items, (item) => item.expected)} />
      </Charts>
      <Rows label="All test data values">
        {items.map((item, index) => (
          <li key={index} className="space-y-1 py-2.5">
            <p className="line-clamp-3 break-all font-mono text-[13px]" title={item.value.slice(0, 500)}>
              {item.value || "(empty value)"}
            </p>
            <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className={quiet}>{item.category}</span>
              <span className={quiet}>Expected: {item.expected}</span>
              <span>{Array.from(item.value).length} characters</span>
            </p>
            <p className="break-words text-slate-600">{item.description}</p>
          </li>
        ))}
      </Rows>
    </>
  );
}

function ChatReport({ summary }: { summary: Summary }) {
  return (
    <Rows label="Chat questions and answers">
      {summary.data.chat.map((message, index) => (
        <li key={index} className="py-3">
          <p className="text-xs font-medium text-slate-500">{message.role === "user" ? "Question" : "Answer"}</p>
          <p className={`whitespace-pre-wrap break-words ${message.role === "user" ? "font-semibold" : ""}`}>{message.text}</p>
        </li>
      ))}
    </Rows>
  );
}

export default function ModuleReports({ summary }: { summary: Summary }) {
  const findings = summary.findings;
  const tabs = [
    { module: MODULES.testCases, label: "Test cases", count: summary.testCases, saved: summary.testCases > 0, Report: TestCaseReport },
    { module: MODULES.checklist, label: "Checklist", count: summary.checklist, saved: summary.checklist > 0, Report: ChecklistReport },
    { module: MODULES.screenshot, label: "Screenshot analysis", count: findings ?? 0, saved: findings !== null, Report: ScreenshotReport },
    { module: MODULES.bugReport, label: "Bug report", count: summary.bugReport ? 1 : 0, saved: !!summary.bugReport, Report: BugReportView },
    { module: MODULES.testData, label: "Test data", count: summary.fieldData?.count ?? 0, saved: !!summary.fieldData, Report: TestDataReport },
    { module: MODULES.chat, label: "QA chat", count: summary.questions, saved: summary.data.chat.length > 0, Report: ChatReport },
  ];

  const [picked, setPicked] = useState("");
  // kichu na bachle prothom je module e data ache
  const active = tabs.find((tab) => tab.label === picked) ?? tabs.find((tab) => tab.saved) ?? tabs[0];
  const { Report } = active;

  return (
    <section className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">Module reports</h2>
      <div role="tablist" aria-label="Module reports" className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={tab === active}
            className={`rounded-full border px-3 py-1.5 text-sm ${tab === active ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-100"}`}
            onClick={() => setPicked(tab.label)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div role="tabpanel" aria-label={active.label} className="space-y-4">
        {active.saved ? (
          <Report summary={summary} />
        ) : (
          <p className="text-sm text-slate-500">Nothing saved yet.</p>
        )}
        <Link href={active.module.href} className="inline-block text-sm font-medium text-indigo-700 hover:underline">
          Open {active.module.name}
        </Link>
      </div>
    </section>
  );
}
