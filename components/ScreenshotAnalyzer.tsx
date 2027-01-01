"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ImagePicker from "@/components/ImagePicker";
import ModuleHeader from "@/components/ModuleHeader";
import { postJson, useStored } from "@/lib/client";
import { sendTo } from "@/lib/handoff";
import { findingToText, type Analysis, type Finding, type ImageInput } from "@/lib/report";

const MODES = [
  { id: "inspect", label: "Find UI bugs" },
  { id: "compare", label: "Compare design vs actual" },
] as const;

const SEVERITY_STYLE = {
  Critical: "bg-red-100 text-red-700",
  Major: "bg-orange-100 text-orange-700",
  Minor: "bg-amber-100 text-amber-700",
  Trivial: "bg-slate-100 text-slate-600",
};

export default function ScreenshotAnalyzer() {
  const router = useRouter();
  const [mode, setMode] = useState<"inspect" | "compare">("inspect");
  const [design, setDesign] = useState<ImageInput[]>([]);
  const [actual, setActual] = useState<ImageInput[]>([]);
  // compare mode e kon box e Ctrl+V jabe; user na bachle khali box ta
  const [picked, setPicked] = useState<"design" | "actual" | null>(null);
  const [context, setContext] = useState("");
  const [analysis, setAnalysis] = useStored<Analysis>("qa-mate:analysis");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const comparing = mode === "compare";
  const ready = actual.length === 1 && (!comparing || design.length === 1);
  const pasteTarget = picked ?? (design.length === 0 ? "design" : "actual");

  // image boshle bachai muche jay, jate porer paste khali box e jay
  function changeImages(set: (images: ImageInput[]) => void, images: ImageInput[]) {
    set(images);
    setPicked(null);
  }

  async function analyze(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    setAnalysis(null);
    try {
      const images = comparing ? [design[0], actual[0]] : [actual[0]];
      const data = await postJson("/api/analyze", { mode, context, images });
      setAnalysis(data.analysis);
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function createBugReport(finding: Finding) {
    sendTo("bugReport", { notes: findingToText(finding), images: actual });
    router.push("/bug-report");
  }

  function writeTestCases() {
    sendTo("testCases", { requirement: `${analysis!.screenSummary}\n${context}`.trim() });
    router.push("/test-cases");
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(analysis!.findings.map(findingToText).join("\n\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  }

  return (
    <div className="space-y-6">
      <ModuleHeader id="screenshot" description="Upload a screenshot to find UI bugs, or compare it with the design." />

      <form onSubmit={analyze} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="sr-only">Analysis type</legend>
          {MODES.map((option) => (
            <label key={option.id} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="mode"
                checked={mode === option.id}
                onChange={() => {
                  setMode(option.id);
                  setAnalysis(null);
                }}
              />
              {option.label}
            </label>
          ))}
        </fieldset>

        <div className={comparing ? "grid gap-4 lg:grid-cols-2" : ""}>
          {comparing && (
            <ImagePicker
              label="Design (expected)"
              images={design}
              max={1}
              onChange={(images) => changeImages(setDesign, images)}
              onError={setError}
              acceptsPaste={pasteTarget === "design"}
              onSelect={() => setPicked("design")}
            />
          )}
          <ImagePicker
            label={comparing ? "Actual screenshot" : "Screenshot"}
            images={actual}
            max={1}
            onChange={(images) => changeImages(setActual, images)}
            onError={setError}
            acceptsPaste={!comparing || pasteTarget === "actual"}
            onSelect={comparing ? () => setPicked("actual") : undefined}
          />
        </div>

        <label className="block text-sm font-medium">
          Context <span className="font-normal text-slate-400">(optional)</span>
          <input
            className="field mt-1"
            maxLength={2000}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Login page of the web app, desktop view"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-slate-400">Hide real customer data in screenshots before uploading.</p>
          <button className="button-primary ml-auto" disabled={loading || !ready}>
            {loading ? "Analyzing..." : "Analyze"}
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
          QA Mate is checking the screenshot...
        </p>
      )}
      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {analysis && !loading && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">{analysis.findings.length} finding(s)</h2>
            <button className="button" onClick={writeTestCases}>Write test cases for this screen</button>
            {analysis.findings.length > 0 && (
              <button className="button" onClick={copyAll}>{copied ? "Copied" : "Copy all"}</button>
            )}
          </div>
          <p className="text-sm text-slate-600">{analysis.screenSummary}</p>
          {analysis.findings.length === 0 && (
            <p className="text-sm text-slate-500">No visible UI problems found. Check the screen yourself as well.</p>
          )}
          {analysis.findings.map((finding, index) => (
            <article key={index} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLE[finding.severity]}`}>
                  {finding.severity}
                </span>
                <span className="text-xs text-slate-500">{finding.category}</span>
                <h3 className="w-full font-semibold">{finding.title}</h3>
              </div>
              <p><span className="font-medium">Location:</span> {finding.location}</p>
              <p>{finding.description}</p>
              <p><span className="font-medium">Suggestion:</span> {finding.suggestion}</p>
              <button className="button" onClick={() => createBugReport(finding)}>Create bug report</button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
