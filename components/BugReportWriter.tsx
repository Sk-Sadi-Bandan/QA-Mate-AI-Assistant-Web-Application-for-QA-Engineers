"use client";

import { askConfirm } from "@/components/ConfirmDialog";
import { useEffect, useState } from "react";
import ImagePicker from "@/components/ImagePicker";
import ModuleHeader from "@/components/ModuleHeader";
import { postJson, useStored } from "@/lib/client";
import { takeFor } from "@/lib/handoff";
import { archiveBug, currentBug } from "@/lib/history";
import { writeStored } from "@/lib/sync";
import {
  MAX_IMAGES,
  REPORT_PRIORITIES,
  SEVERITIES,
  reportToText,
  type BugReport,
  type ImageInput,
} from "@/lib/report";

const STORAGE_KEY = "qa-mate:bug-report";
const HISTORY_FULL = "Could not save the old report to History because the browser storage is full. Delete some history first.";

const FIELDS = [
  { key: "environment", label: "Environment", rows: 1 },
  { key: "preconditions", label: "Preconditions", rows: 2 },
  { key: "steps", label: "Steps to Reproduce", rows: 5 },
  { key: "expectedResult", label: "Expected Result", rows: 2 },
  { key: "actualResult", label: "Actual Result", rows: 2 },
] as const;

export default function BugReportWriter() {
  const [notes, setNotes] = useState("");
  const [environment, setEnvironment] = useState("");
  const [images, setImages] = useState<ImageInput[]>([]);
  const [report, setReport] = useStored<BugReport>(STORAGE_KEY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  // Screenshot Analyzer ba Test Execution theke asha data
  useEffect(() => {
    const data = takeFor("bugReport");
    if (!data) return;
    setNotes(data.notes);
    setImages(data.images);
    setEnvironment(data.environment ?? "");
    // purono report muche na giye history te jay
    if (!archiveBug(currentBug())) {
      setError(HISTORY_FULL);
      return;
    }
    try {
      writeStored(STORAGE_KEY, null);
    } catch {}
    setReport(null);
  }, [setReport]);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    if (notes.trim().length < 5 && images.length === 0) {
      setError("Write a short note or add a screenshot.");
      return;
    }
    if (report && !(await askConfirm("Your current bug report will be saved to History and replaced. Continue?", { action: "Replace" }))) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const data = await postJson("/api/bug-report", { notes, environment, images });
      if (!archiveBug(report)) throw new Error(HISTORY_FULL);
      setReport(data.report);
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const update = (changes: Partial<BugReport>) => report && setReport({ ...report, ...changes });

  async function copy() {
    try {
      await navigator.clipboard.writeText(reportToText(report!));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy. Use Download instead.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([reportToText(report!)], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "bug-report.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function clearReport() {
    if (await askConfirm("Delete this bug report? It will not be saved to History.", { action: "Delete", danger: true })) setReport(null);
  }

  return (
    <div className="space-y-6">
      <ModuleHeader id="bugReport" description="Add rough notes or screenshots and AI will write a clear bug report." />

      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <label className="block text-sm font-medium">
          What went wrong?
          <textarea
            className="field mt-1 min-h-28"
            maxLength={5000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="login button not working after entering correct email and password, no error shown"
          />
        </label>

        <label className="block text-sm font-medium">
          Environment <span className="font-normal text-slate-400">(optional)</span>
          <input
            className="field mt-1"
            maxLength={300}
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            placeholder="Chrome, Windows 11, staging, build 2.4.1"
          />
        </label>

        <ImagePicker label="Screenshots (optional)" images={images} max={MAX_IMAGES} onChange={setImages} onError={setError} acceptsPaste />

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-slate-400">Hide real customer data in screenshots before uploading.</p>
          <button className="button-primary ml-auto" disabled={loading}>
            {loading ? "Generating..." : "Generate Report"}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading && (
        <p role="status" className="animate-pulse text-center text-sm text-slate-500">
          QA Mate is writing the bug report...
        </p>
      )}
      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {report && !loading && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">Bug Report</h2>
            <button className="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
            <button className="button" onClick={download}>Download</button>
            <button className="button text-red-600" onClick={clearReport}>Clear</button>
          </div>

          {report.missingInfo.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <p className="font-medium">Add these details to make the report stronger:</p>
              <ul className="list-disc pl-5">
                {report.missingInfo.map((question) => <li key={question}>{question}</li>)}
              </ul>
            </div>
          )}

          <label className="block text-sm font-medium">
            Title
            <input className="field mt-1" value={report.title} onChange={(e) => update({ title: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-4 text-sm font-medium">
            <label>
              Severity
              <select className="field mt-1 w-36" value={report.severity} onChange={(e) => update({ severity: e.target.value as BugReport["severity"] })}>
                {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>
              Priority
              <select className="field mt-1 w-36" value={report.priority} onChange={(e) => update({ priority: e.target.value as BugReport["priority"] })}>
                {REPORT_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
          </div>
          {FIELDS.map((field) => (
            <label key={field.key} className="block text-sm font-medium">
              {field.label}
              <textarea
                className="field field-sizing-content mt-1"
                rows={field.rows}
                value={report[field.key]}
                onChange={(e) => update({ [field.key]: e.target.value })}
              />
            </label>
          ))}
          <p className="text-xs text-slate-500">
            Review the report before using it. Attach the screenshots yourself in your bug tracker.
          </p>
        </section>
      )}
    </div>
  );
}
