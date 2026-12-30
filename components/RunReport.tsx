"use client";

import { askConfirm } from "@/components/ConfirmDialog";
import { useEffect, useState } from "react";
import RunQuestions from "@/components/RunQuestions";
import { downloadFrom, postJson } from "@/lib/client";
import { countRun, reportText, resultSignature, type Run, type Status } from "@/lib/run";

const TEXT_COLORS: Record<Status, string> = {
  Pass: "text-green-600",
  Fail: "text-red-600",
  Blocked: "text-amber-600",
  "Not Run": "text-slate-500",
};

// eki result er jonno ek barer beshi request jabe na (tab bodlaleo)
const requests = new Map<string, Promise<{ summary: string; fallbackModel: string | null }>>();

function requestSummary(run: Run, key: string) {
  let request = requests.get(key);
  if (!request) {
    request = postJson("/api/run/summary", { run }).finally(() => requests.delete(key));
    requests.set(key, request!);
  }
  return request!;
}

export default function RunReport({ run, update }: { run: Run; update: (change: (current: Run) => Run) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const counts = countRun(run.items);
  const withStatus = (...statuses: Status[]) => run.items.filter((item) => statuses.includes(item.status));
  const notRun = withStatus("Not Run");
  const groups = [
    { title: "Failed and blocked", items: withStatus("Fail", "Blocked"), empty: "No failed or blocked tests." },
    { title: "Passed", items: withStatus("Pass"), empty: "No passed tests yet." },
    // sob test run hoye gele ei list dekhanor dorkar nei
    ...(notRun.length ? [{ title: "Not run", items: notRun, empty: "" }] : []),
  ];
  const signature = resultSignature(run.items);
  const outdated = !!run.summaryFor && run.summaryFor !== signature;
  // kokhono lekha hoyni, ba AI er lekha purono hoye geche
  const needsSummary = counts.executed > 0 && (run.summaryAuto === undefined ? !run.summary : run.summaryAuto && outdated);

  const cards = [
    { label: "Total", value: counts.total, color: "text-slate-900" },
    { label: "Passed", value: counts.pass, color: "text-green-600" },
    { label: "Failed", value: counts.fail, color: "text-red-600" },
    { label: "Blocked", value: counts.blocked, color: "text-amber-600" },
    { label: "Not Run", value: counts.notRun, color: "text-slate-500" },
    { label: "Pass rate", value: `${counts.passRate}%`, color: "text-indigo-600" },
  ];
  const bars = [
    { value: counts.pass, color: "bg-green-600" },
    { value: counts.fail, color: "bg-red-600" },
    { value: counts.blocked, color: "bg-amber-500" },
  ];

  async function generate() {
    setError("");
    setNotice("");
    setLoading(true);
    const before = run.summary;
    try {
      const data = await requestSummary(run, `${run.startedAt}|${signature}`);
      // lekhar modhhe tester kichu type korle tar lekhai thakbe
      update((current) =>
        current.summary === before ? { ...current, summary: data.summary, summaryFor: signature, summaryAuto: true } : current,
      );
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (needsSummary) generate();
    // sudhu result bodlale abar chalbe, protita render e noy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsSummary, signature, run.startedAt]);

  async function writeSummary() {
    const ownText = run.summary && !run.summaryAuto;
    if (ownText && !(await askConfirm("This will replace your current summary. Continue?", { action: "Replace" }))) return;
    await generate();
  }

  async function downloadExcel() {
    setError("");
    try {
      await downloadFrom("/api/run/export", { run }, "test-report.xlsx");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(reportText(run));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy. Use Download Excel instead.");
    }
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 md:p-6 print:border-0 print:p-0 print:[print-color-adjust:exact]">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h2 className="text-lg font-semibold">Test Report: {run.name}</h2>
          <p className="text-sm text-slate-500">
            {[run.startedAt.slice(0, 10), run.build && `Build ${run.build}`, run.environment, run.tester && `Tester: ${run.tester}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button className="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
          <button className="button" onClick={downloadExcel}>Download Excel</button>
          <button className="button" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 print:grid-cols-6">
        {cards.map((card) => (
          <div key={card.label} className="rounded-lg border border-slate-200 p-3">
            <dt className="text-xs uppercase text-slate-500">{card.label}</dt>
            <dd className={`text-2xl font-bold ${card.color}`}>{card.value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div role="img" aria-label={`${counts.progress}% executed`} className="flex h-3 overflow-hidden rounded-full bg-slate-200">
          {bars.map((bar) => (
            <span key={bar.color} className={bar.color} style={{ width: `${(bar.value / counts.total) * 100}%` }} />
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {counts.progress}% executed. Pass rate is counted from executed tests only.
        </p>
      </div>

      {groups.map((group) => (
        <div key={group.title} className="space-y-2">
          <h3 className="break-after-avoid font-semibold">
            {group.title} ({group.items.length})
          </h3>
          {group.items.length === 0 ? (
            <p className="text-sm text-slate-500">{group.empty}</p>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 text-sm">
              {group.items.map((item) => (
                <li key={item.id} className="break-inside-avoid p-3">
                  <p className="break-words">
                    <span className={`font-semibold ${TEXT_COLORS[item.status]}`}>{item.status}</span>
                    {" · "}{item.id} · {item.priority} · {item.title}
                  </p>
                  {item.note && <p className="whitespace-pre-wrap break-words text-slate-600">{item.note}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-auto font-semibold">Summary</h3>
          <button className="button-primary print:hidden" disabled={loading || counts.executed === 0} onClick={writeSummary}>
            {loading ? "Writing..." : run.summary ? "Regenerate" : "Write with AI"}
          </button>
        </div>
        {outdated && (
          <p role="status" className="text-sm text-amber-700 print:hidden">Results changed after this summary was written. Check it or write it again.</p>
        )}
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 print:hidden">{error}</p>}
        {notice && <p role="status" className="text-sm text-amber-700 print:hidden">{notice}</p>}
        <textarea
          aria-label="Summary"
          rows={4}
          maxLength={10000}
          className="field field-sizing-content print:hidden"
          placeholder={loading ? "QA Mate is writing the summary..." : "Report summary. It is written automatically, or write your own. To ask a question, use the box below."}
          value={run.summary}
          onChange={(e) => update((current) => ({ ...current, summary: e.target.value, summaryAuto: false }))}
        />
        <p className="hidden whitespace-pre-wrap text-sm print:block">{run.summary || "No summary."}</p>
        <p className="text-xs text-slate-400 print:hidden">
          The summary is written automatically when you open this report. Test titles and notes are sent to Gemini, so do not include confidential data.
        </p>
      </div>

      <RunQuestions run={run} update={update} />
    </section>
  );
}
