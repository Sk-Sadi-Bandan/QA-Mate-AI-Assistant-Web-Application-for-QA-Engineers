"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { askConfirm } from "@/components/ConfirmDialog";
import ModuleHeader from "@/components/ModuleHeader";
import { Mark, RESULTS, SEVERITY_CHIP, chip, resultOf } from "@/components/results";
import { downloadFrom, saveFile } from "@/lib/client";
import {
  MAX_SAVED_BUGS,
  MAX_SAVED_RUNS,
  compareRuns,
  currentBug,
  currentRun,
  deleteBugEntry,
  deleteRunEntry,
  formatDate,
  readBugs,
  readRuns,
  reopenBug,
  reopenRun,
  worthSaving,
  type SavedBug,
  type SavedRun,
} from "@/lib/history";
import { MODULES } from "@/lib/modules";
import { reportToText, type BugReport } from "@/lib/report";
import { countRun, reportText, type Run } from "@/lib/run";

const panel = "min-w-0 rounded-xl border border-slate-200 bg-white p-5";
const STORAGE_FULL = "Could not save to History because the browser storage is full. Delete some history first.";

type Data = { run: Run | null; runs: SavedRun[]; bug: BugReport | null; bugs: SavedBug[] };
const load = (): Data => ({ run: currentRun(), runs: readRuns(), bug: currentBug(), bugs: readBugs() });

function RunCard({ run, current, children }: { run: Run; current?: boolean; children: React.ReactNode }) {
  const counts = countRun(run.items);

  return (
    <li className={`${panel} ${current ? "border-indigo-300" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold">
            <span className="break-words">{run.name || "Test run"}</span>
            {current && <span className={`${chip} bg-indigo-100 text-indigo-800`}>Current</span>}
          </h3>
          <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-500">
            <span>{formatDate(run.startedAt)}</span>
            {run.build && <span>Build {run.build}</span>}
            {run.environment && <span>{run.environment}</span>}
            {run.tester && <span>Tester: {run.tester}</span>}
          </p>
        </div>
        <p className="text-right">
          <span className="block text-3xl font-bold">{counts.executed ? `${counts.passRate}%` : "–"}</span>
          <span className="text-xs text-slate-500">pass rate</span>
        </p>
      </div>

      <div aria-hidden="true" className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full">
        {RESULTS.filter((result) => counts[result.key]).map((result) => (
          <span key={result.key} className={result.bar} style={{ flexGrow: counts[result.key] }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {RESULTS.map((result) => (
          <li key={result.key} className="flex items-center gap-1.5">
            <Mark result={result} />
            {result.label} <span className="font-semibold">{counts[result.key]}</span>
          </li>
        ))}
      </ul>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-indigo-700">View results ({counts.total})</summary>
        <ul className="mt-2 max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 px-3">
          {run.items.map((item) => (
            <li key={item.id} className="flex gap-3 py-2">
              <span className="mt-0.5"><Mark result={resultOf(item.status)} /></span>
              <div className="min-w-0">
                <p className="break-words">{item.title || "(no title)"}</p>
                <p className="flex flex-wrap gap-x-3 text-xs text-slate-500">
                  <span>{item.status}</span>
                  <span>{item.id}</span>
                  <span>{item.priority} priority</span>
                </p>
                {item.note && <p className="whitespace-pre-wrap break-words text-xs text-slate-600">Note: {item.note}</p>}
              </div>
            </li>
          ))}
        </ul>
        {run.summary && <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3">{run.summary}</p>}
      </details>

      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

function Compare({ runs }: { runs: Run[] }) {
  const [picked, setPicked] = useState<{ older?: string; newer?: string }>({});
  // runs: notun theke purono
  const newer = runs.find((run) => run.startedAt === picked.newer) ?? runs[0];
  const older = runs.find((run) => run.startedAt === picked.older) ?? runs.find((run) => run !== newer) ?? runs[1];
  const before = countRun(older.items);
  const after = countRun(newer.items);
  const result = compareRuns(older, newer);
  const rows = [
    ...RESULTS.map((item) => ({ label: item.label, before: `${before[item.key]}`, after: `${after[item.key]}` })),
    { label: "Pass rate", before: `${before.passRate}%`, after: `${after.passRate}%` },
  ];
  const changes = [
    { title: "Now failing or blocked", items: result.broken },
    { title: "Fixed: now passing", items: result.fixed },
    { title: "Other changes", items: result.other },
  ].filter((group) => group.items.length);

  return (
    <details className={panel}>
      <summary className="cursor-pointer font-semibold">Compare two runs</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {([["older", "First run", older], ["newer", "Second run", newer]] as const).map(([key, label, value]) => (
          <label key={key} className="min-w-0 text-sm font-medium">
            {label}
            <select className="field mt-1" value={value.startedAt} onChange={(e) => setPicked({ older: older.startedAt, newer: newer.startedAt, [key]: e.target.value })}>
              {runs.map((run) => (
                <option key={run.startedAt} value={run.startedAt}>
                  {formatDate(run.startedAt)}, {run.name || "Test run"}{run.build ? `, build ${run.build}` : ""}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <table className="mt-4 w-full max-w-md text-left text-sm">
        <thead className="border-b border-slate-200 text-xs text-slate-500">
          <tr>
            <th className="py-1.5">Result</th>
            <th className="py-1.5 text-right">First run</th>
            <th className="py-1.5 text-right">Second run</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-slate-100">
              <th scope="row" className="py-1.5 font-normal">{row.label}</th>
              <td className="py-1.5 text-right">{row.before}</td>
              <td className="py-1.5 text-right font-semibold">{row.after}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 space-y-3 text-sm">
        {older === newer ? (
          <p className="text-slate-500">Choose two different runs.</p>
        ) : result.shared === 0 ? (
          <p className="text-slate-500">These two runs have no tests in common.</p>
        ) : (
          <>
            <p className="text-slate-500">
              {result.shared} test(s) are in both runs, {result.onlyOlder} only in the first and {result.onlyNewer} only in the second.
            </p>
            {changes.length === 0 && <p>No test changed its result.</p>}
            {changes.map((group) => (
              <div key={group.title}>
                <h3 className="font-medium">{group.title} ({group.items.length})</h3>
                <ul className="mt-1 space-y-1">
                  {group.items.map(({ item, before }) => (
                    <li key={item.id} className="flex gap-2">
                      <span className="mt-0.5"><Mark result={resultOf(item.status)} /></span>
                      <span className="min-w-0 break-words">
                        {item.title || "(no title)"}
                        <span className="text-slate-500">: was {before}, now {item.status}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
      </div>
    </details>
  );
}

export default function History() {
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<"runs" | "bugs">("runs");
  const [error, setError] = useState("");

  useEffect(() => setData(load()), []);

  const refresh = () => setData(load());

  async function openRun(entry: SavedRun) {
    const message = worthSaving(data?.run ?? null)
      ? "Reopen this run? Your current run will be saved to History."
      : "Reopen this run? It will become your current run.";
    if (!(await askConfirm(message, { action: "Reopen" }))) return;
    if (!reopenRun(entry)) return setError(STORAGE_FULL);
    router.push(MODULES.execution.href);
  }

  async function openBug(entry: SavedBug) {
    const message = data?.bug
      ? "Reopen this bug report? Your current report will be saved to History."
      : "Reopen this bug report? It will become your current report.";
    if (!(await askConfirm(message, { action: "Reopen" }))) return;
    if (!reopenBug(entry)) return setError(STORAGE_FULL);
    router.push(MODULES.bugReport.href);
  }

  async function removeRun(entry: SavedRun) {
    if (!(await askConfirm("Delete this run from History?", { action: "Delete", danger: true }))) return;
    deleteRunEntry(entry);
    refresh();
  }

  async function removeBug(entry: SavedBug) {
    if (!(await askConfirm("Delete this bug report from History?", { action: "Delete", danger: true }))) return;
    deleteBugEntry(entry);
    refresh();
  }

  async function excel(run: Run) {
    setError("");
    try {
      await downloadFrom("/api/run/export", { run }, "test-report.xlsx");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setError("");
    } catch {
      setError("Could not copy. Use Download instead.");
    }
  }

  const download = (report: BugReport) => saveFile(new Blob([reportToText(report)], { type: "text/markdown" }), "bug-report.md");

  const allRuns = data
    ? [...(data.run ? [data.run] : []), ...data.runs.map((entry) => entry.run)].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    : [];
  const bugCount = data ? data.bugs.length + (data.bug ? 1 : 0) : 0;

  const bugCard = (report: BugReport, when: string, current: boolean, actions: React.ReactNode) => (
    <li key={when || "current"} className={`${panel} ${current ? "border-indigo-300" : ""}`}>
      <h3 className="flex flex-wrap items-center gap-2 font-semibold">
        <span className="break-words">{report.title || "(no title)"}</span>
        {current && <span className={`${chip} bg-indigo-100 text-indigo-800`}>Current</span>}
      </h3>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <span className={`${chip} ${SEVERITY_CHIP[report.severity] ?? SEVERITY_CHIP.Trivial}`}>{report.severity} severity</span>
        <span className={`${chip} border border-slate-300 text-slate-700`}>{report.priority} priority</span>
        {when && <span>Saved {formatDate(when)}</span>}
      </p>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-indigo-700">View report</summary>
        <pre className="mt-2 max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-sans">{reportToText(report)}</pre>
      </details>
      <div className="mt-4 flex flex-wrap gap-2">{actions}</div>
    </li>
  );

  return (
    <div className="space-y-5">
      <ModuleHeader id="history" description="Earlier test runs and bug reports. The current ones are shown first." />

      <div role="tablist" className="flex flex-wrap gap-2">
        {([["runs", "Test runs", allRuns.length], ["bugs", "Bug reports", bugCount]] as const).map(([id, label, count]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "button-primary" : "button"} onClick={() => setTab(id)}>
            {label} ({count})
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {data && tab === "runs" && (
        <>
          {allRuns.length === 0 && (
            <section className={`${panel} text-sm text-slate-500`}>
              No test runs yet. Start one in <Link href={MODULES.execution.href} className="font-medium text-indigo-700 underline">Test Execution</Link>.
            </section>
          )}
          {allRuns.length > 1 && <Compare runs={allRuns} />}
          <ul className="space-y-3">
            {data.run && (
              <RunCard run={data.run} current>
                <Link href={MODULES.execution.href} className="button">Open Test Execution</Link>
                <button className="button" onClick={() => excel(data.run!)}>Download Excel</button>
                <button className="button" onClick={() => copy(reportText(data.run!))}>Copy report</button>
              </RunCard>
            )}
            {data.runs.map((entry) => (
              <RunCard key={`${entry.savedAt}|${entry.run.startedAt}`} run={entry.run}>
                <button className="button" onClick={() => openRun(entry)}>Reopen</button>
                <button className="button" onClick={() => excel(entry.run)}>Download Excel</button>
                <button className="button" onClick={() => copy(reportText(entry.run))}>Copy report</button>
                <button className="button text-red-600" onClick={() => removeRun(entry)}>Delete</button>
              </RunCard>
            ))}
          </ul>
          <p className="text-xs text-slate-500">
            When you start a new run, the old one is saved here if it has any result or note. The last {MAX_SAVED_RUNS} runs are kept.
          </p>
        </>
      )}

      {data && tab === "bugs" && (
        <>
          {bugCount === 0 && (
            <section className={`${panel} text-sm text-slate-500`}>
              No bug reports yet. Write one in <Link href={MODULES.bugReport.href} className="font-medium text-indigo-700 underline">Bug Report Writer</Link>.
            </section>
          )}
          <ul className="space-y-3">
            {data.bug &&
              bugCard(data.bug, "", true, (
                <>
                  <Link href={MODULES.bugReport.href} className="button">Open Bug Report Writer</Link>
                  <button className="button" onClick={() => copy(reportToText(data.bug!))}>Copy</button>
                  <button className="button" onClick={() => download(data.bug!)}>Download</button>
                </>
              ))}
            {data.bugs.map((entry) =>
              bugCard(entry.report, entry.savedAt, false, (
                <>
                  <button className="button" onClick={() => openBug(entry)}>Reopen</button>
                  <button className="button" onClick={() => copy(reportToText(entry.report))}>Copy</button>
                  <button className="button" onClick={() => download(entry.report)}>Download</button>
                  <button className="button text-red-600" onClick={() => removeBug(entry)}>Delete</button>
                </>
              )),
            )}
          </ul>
          <p className="text-xs text-slate-500">
            A bug report is saved here when a new one replaces it. The last {MAX_SAVED_BUGS} reports are kept.
          </p>
        </>
      )}
    </div>
  );
}
