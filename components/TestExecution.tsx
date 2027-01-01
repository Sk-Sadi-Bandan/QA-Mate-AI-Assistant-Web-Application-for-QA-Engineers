"use client";

import { askConfirm } from "@/components/ConfirmDialog";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ModuleHeader from "@/components/ModuleHeader";
import RunReport from "@/components/RunReport";
import { CHECKLIST_KEY, type ChecklistItem } from "@/lib/checklist";
import { useStored } from "@/lib/client";
import { sendTo } from "@/lib/handoff";
import { archiveRun, worthSaving } from "@/lib/history";
import { RUN_KEY, STATUSES, countRun, runFromChecklist, runFromTestCases, type Run, type RunItem, type Status } from "@/lib/run";
import type { TestCase } from "@/lib/testcase";

const STATUS_STYLES: Record<Status, string> = {
  "Not Run": "border-slate-300 bg-slate-100 text-slate-700",
  Pass: "border-green-600 bg-green-600 text-white",
  Fail: "border-red-600 bg-red-600 text-white",
  Blocked: "border-amber-500 bg-amber-500 text-white",
};

const RUN_FIELDS = [
  { key: "name", label: "Run name", max: 200, placeholder: "Sprint 12 regression" },
  { key: "build", label: "Build / Version", max: 100, placeholder: "2.4.1" },
  { key: "environment", label: "Environment", max: 300, placeholder: "Chrome, Windows 11, staging" },
  { key: "tester", label: "Tester", max: 100, placeholder: "Your name" },
] as const;

function readList<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export default function TestExecution() {
  const router = useRouter();
  const [run, setRun] = useStored<Run>(RUN_KEY);
  const [tab, setTab] = useState<"run" | "report">("run");
  const [filter, setFilter] = useState<Status | "All">("All");
  const [sources, setSources] = useState<{ testCases: TestCase[]; checklist: ChecklistItem[] }>({ testCases: [], checklist: [] });

  useEffect(() => {
    setSources({
      testCases: readList<TestCase>("qa-mate:test-cases"),
      checklist: readList<ChecklistItem>(CHECKLIST_KEY),
    });
  }, []);

  async function start(next: Run) {
    if (next.items.length === 0) return;
    const message = worthSaving(run)
      ? "Your current test run will be saved to History and replaced. Continue?"
      : "This will replace your current test run. Continue?";
    if (run && !(await askConfirm(message, { action: "Replace" }))) return;
    if (!archiveRun(run)) {
      await askConfirm("Could not save the current run to History because the browser storage is full. Delete some history first.", { action: "OK", hideCancel: true });
      return;
    }
    setRun(next);
    setFilter("All");
    setTab("run");
  }

  const updateItem = (id: string, changes: Partial<RunItem>) =>
    setRun((current) => current && { ...current, items: current.items.map((item) => (item.id === id ? { ...item, ...changes } : item)) });

  async function reportBug(item: RunItem) {
    let hasReport = false;
    try {
      hasReport = !!localStorage.getItem("qa-mate:bug-report");
    } catch {}
    if (hasReport && !(await askConfirm("Your current bug report will be saved to History and replaced. Continue?", { action: "Replace" }))) return;
    const notes = [
      `Failed test ${item.id}: ${item.title}`,
      item.note && `Actual result: ${item.note}`,
      item.expected && `Expected result: ${item.expected}`,
      item.details,
    ]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 5000);
    const environment = [run?.environment, run?.build && `build ${run.build}`].filter(Boolean).join(", ").slice(0, 300);
    sendTo("bugReport", { notes, environment, images: [] });
    router.push("/bug-report");
  }

  async function deleteRun() {
    if (await askConfirm("Delete this test run and its results? It will not be saved to History.", { action: "Delete", danger: true })) setRun(null);
  }

  const counts = run ? countRun(run.items) : null;
  const shown = run?.items.filter((item) => filter === "All" || item.status === filter) ?? [];

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <ModuleHeader id="execution" description="Run your test cases or checklist, record results and create a test report." />
      </div>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 print:hidden">
        <h2 className="text-sm font-semibold">{run ? "Start a new run" : "Start a test run"}</h2>
        <div className="flex flex-wrap gap-2">
          <button className="button" disabled={!sources.testCases.length} onClick={() => start(runFromTestCases(sources.testCases))}>
            From test cases ({sources.testCases.length})
          </button>
          <button className="button" disabled={!sources.checklist.length} onClick={() => start(runFromChecklist(sources.checklist))}>
            From checklist ({sources.checklist.length})
          </button>
        </div>
        {!sources.testCases.length && !sources.checklist.length && !run && (
          <p className="text-sm text-slate-500">Create test cases or a checklist first, then come back here.</p>
        )}
        <p className="text-xs text-slate-500">
          Results of the run you replace are saved in <Link href="/history" className="font-medium text-indigo-700 underline">History</Link>.
        </p>
      </section>

      {run && counts && (
        <>
          <div role="tablist" className="flex flex-wrap items-center gap-2 print:hidden">
            {([["run", "Execute"], ["report", "Report"]] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "button-primary" : "button"} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
            <p className="ml-auto text-sm text-slate-500">
              {counts.executed} of {counts.total} executed ({counts.progress}%)
            </p>
            <button className="button text-red-600" onClick={deleteRun}>
              Delete run
            </button>
          </div>

          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium sm:grid-cols-2 xl:grid-cols-4 print:hidden">
            {RUN_FIELDS.map((field) => (
              <label key={field.key}>
                {field.label}
                <input className="field mt-1" maxLength={field.max} placeholder={field.placeholder} value={run[field.key]} onChange={(e) => setRun({ ...run, [field.key]: e.target.value })} />
              </label>
            ))}
          </div>

          {tab === "report" ? (
            <RunReport
              run={run}
              // AI er uttor ashar age notun run shuru hole purono uttor boshbe na
              update={(change) => setRun((current) => (current?.startedAt === run.startedAt ? change(current) : current))}
            />
          ) : (
            <section className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["All", ...STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    aria-pressed={filter === status}
                    className={`rounded-full border px-3 py-1 text-sm ${filter === status ? "border-indigo-600 bg-indigo-50 font-medium text-indigo-700" : "border-slate-300 bg-white"}`}
                    onClick={() => setFilter(status)}
                  >
                    {status} ({status === "All" ? counts.total : run.items.filter((item) => item.status === status).length})
                  </button>
                ))}
              </div>

              {shown.length === 0 && <p className="text-sm text-slate-500">No tests with this status.</p>}

              <ul className="space-y-3">
                {shown.map((item) => (
                  <li key={item.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                    <div className="flex flex-wrap items-start gap-3">
                      <div className="min-w-0 flex-1 basis-60">
                        <p className="text-xs text-slate-500">
                          {item.id} · {item.group || "General"} · {item.priority} priority
                        </p>
                        <p className="break-words font-medium">{item.title || "(no title)"}</p>
                      </div>
                      <div role="group" aria-label={`${item.id} result`} className="flex gap-1">
                        {(["Pass", "Fail", "Blocked"] as const).map((status) => (
                          <button
                            key={status}
                            aria-pressed={item.status === status}
                            className={`rounded-lg border px-3 py-1.5 font-medium ${item.status === status ? STATUS_STYLES[status] : "border-slate-300 bg-white hover:bg-slate-100"}`}
                            onClick={() => updateItem(item.id, { status: item.status === status ? "Not Run" : status })}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(item.details || item.expected) && (
                      <details>
                        <summary className="cursor-pointer text-indigo-700">Steps and expected result</summary>
                        <div className="mt-2 space-y-2 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3">
                          {item.details && <p>{item.details}</p>}
                          {item.expected && <p><span className="font-medium">Expected result:</span> {item.expected}</p>}
                        </div>
                      </details>
                    )}

                    <div className="flex flex-wrap items-start gap-2">
                      <textarea
                        aria-label={`${item.id} notes`}
                        rows={1}
                        maxLength={5000}
                        className="field field-sizing-content min-w-0 flex-1 basis-60"
                        placeholder={item.status === "Fail" ? "What happened? (actual result)" : "Notes (optional)"}
                        value={item.note}
                        onChange={(e) => updateItem(item.id, { note: e.target.value })}
                      />
                      {item.status === "Fail" && <button className="button text-red-600" onClick={() => reportBug(item)}>Report Bug</button>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
