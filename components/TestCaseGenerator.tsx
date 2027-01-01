"use client";

import { checkLocked } from "@/lib/client";
import { askConfirm } from "@/components/ConfirmDialog";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ModuleHeader from "@/components/ModuleHeader";
import { takeFor } from "@/lib/handoff";
import { writeStored } from "@/lib/sync";
import { runFromTestCases } from "@/lib/run";
import { startRun } from "@/lib/start-run";
import { CASE_TYPES, COUNTS, PRIORITIES, type TestCase } from "@/lib/testcase";

const STORAGE_KEY = "qa-mate:test-cases";

type TextField = "title" | "preconditions" | "steps" | "testData" | "expectedResult";

const TEXT_COLUMNS: { key: TextField; label: string; width: string }[] = [
  { key: "title", label: "Title", width: "w-[17%]" },
  { key: "preconditions", label: "Preconditions", width: "w-[15%]" },
  { key: "steps", label: "Steps", width: "" },
  { key: "testData", label: "Test Data", width: "w-[14%]" },
  { key: "expectedResult", label: "Expected Result", width: "w-[18%]" },
];

export default function TestCaseGenerator() {
  const router = useRouter();
  const [moduleName, setModuleName] = useState("");
  const [requirement, setRequirement] = useState("");
  const [types, setTypes] = useState<string[]>([...CASE_TYPES]);
  const [count, setCount] = useState<number>(COUNTS[0]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Screenshot Analyzer theke asha screen er bornona
  useEffect(() => {
    const data = takeFor("testCases");
    if (data) setRequirement(data.requirement);
  }, []);

  // Page refresh dileo jate result na haray
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setTestCases(saved);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      writeStored(STORAGE_KEY, JSON.stringify(testCases));
    } catch {}
  }, [testCases, loaded]);

  async function post(url: string, body: unknown) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    checkLocked(response);
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error ?? "Server error. Please try again.");
    }
    return response;
  }

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    if (testCases.length > 0 && !(await askConfirm("This will replace your current test cases. Continue?", { action: "Replace" }))) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const response = await post("/api/generate", { requirement, moduleName, types, count });
      const data = await response.json();
      setTestCases(data.testCases);
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function download(format: "xlsx" | "csv") {
    setError("");
    try {
      const response = await post("/api/export", { format, testCases });
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `test-cases.${format}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function update(index: number, changes: Partial<TestCase>) {
    setTestCases((current) => current.map((item, i) => (i === index ? { ...item, ...changes } : item)));
  }

  function addRow() {
    setTestCases((current) => {
      const last = Math.max(0, ...current.map((item) => Number(item.id.replace(/\D/g, "")) || 0));
      return [
        ...current,
        {
          id: `TC-${String(last + 1).padStart(3, "0")}`,
          title: "",
          type: "Positive",
          priority: "Medium",
          preconditions: "",
          steps: "",
          testData: "",
          expectedResult: "",
        },
      ];
    });
  }

  async function clearAll() {
    if (await askConfirm("Delete all test cases?", { action: "Delete", danger: true })) setTestCases([]);
  }

  async function execute() {
    if (await startRun(runFromTestCases(testCases))) router.push("/execution");
  }

  return (
    <div className="space-y-6">
      <ModuleHeader id="testCases" description="Enter a requirement or user story and AI will write the test cases." />

      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <label className="block text-sm font-medium">
          Module name <span className="font-normal text-slate-400">(optional)</span>
          <input
            className="field mt-1"
            value={moduleName}
            maxLength={100}
            onChange={(e) => setModuleName(e.target.value)}
            placeholder="Login"
          />
        </label>

        <label className="block text-sm font-medium">
          Requirement / User story
          <textarea
            className="field mt-1 min-h-32"
            required
            minLength={10}
            maxLength={10000}
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="As a user, I can log in with email and password. Password must be 8-20 characters. After 5 wrong attempts the account is locked for 15 minutes."
          />
        </label>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
          <fieldset className="flex flex-wrap items-center gap-4">
            <legend className="sr-only">Test types</legend>
            {CASE_TYPES.map((type) => (
              <label key={type} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={types.includes(type)}
                  onChange={(e) =>
                    setTypes((current) =>
                      e.target.checked ? [...current, type] : current.filter((t) => t !== type),
                    )
                  }
                />
                {type}
              </label>
            ))}
          </fieldset>

          <label className="flex items-center gap-2 whitespace-nowrap">
            How many?
            <select className="field w-20" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {COUNTS.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>

          <button className="button-primary ml-auto" disabled={loading || types.length === 0}>
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
        <p className="text-xs text-slate-400">
          With a free Gemini key, do not paste real or confidential client data.
        </p>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading && (
        <p role="status" className="animate-pulse text-center text-sm text-slate-500">
          QA Mate is writing test cases. This can take 1-2 minutes if the model is busy...
        </p>
      )}

      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {testCases.length > 0 && !loading && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">{testCases.length} test cases</h2>
            <button className="button" onClick={addRow}>+ Row</button>
            <button className="button" onClick={() => download("xlsx")}>Download Excel</button>
            <button className="button" onClick={() => download("csv")}>Download CSV</button>
            <button className="button text-red-600" onClick={clearAll}>Clear</button>
            <button className="button-primary" onClick={execute}>
              Start Execution
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Click any cell to edit it. AI can make mistakes, so review the test cases before using them.
          </p>

          <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[1050px] table-fixed text-left">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>
                  <th className="w-28 p-2">ID / Type / Priority</th>
                  {TEXT_COLUMNS.map((column) => (
                    <th key={column.key} className={`${column.width} p-2`}>{column.label}</th>
                  ))}
                  <th className="w-10 p-2"><span className="sr-only">Delete</span></th>
                </tr>
              </thead>
              <tbody>
                {testCases.map((testCase, index) => (
                  <tr key={testCase.id} className="border-t border-slate-200 align-top">
                    <td className="space-y-1 p-1 text-sm">
                      <p className="p-1 font-medium">{testCase.id}</p>
                      <select
                        aria-label={`${testCase.id} Type`}
                        className="cell"
                        value={testCase.type}
                        onChange={(e) => update(index, { type: e.target.value as TestCase["type"] })}
                      >
                        {CASE_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <select
                        aria-label={`${testCase.id} Priority`}
                        className="cell"
                        value={testCase.priority}
                        onChange={(e) => update(index, { priority: e.target.value as TestCase["priority"] })}
                      >
                        {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </td>
                    {TEXT_COLUMNS.map((column) => (
                      <td key={column.key} className="p-1">
                        <textarea
                          aria-label={`${testCase.id} ${column.label}`}
                          className="cell field-sizing-content min-h-16"
                          value={testCase[column.key]}
                          onChange={(e) => update(index, { [column.key]: e.target.value })}
                        />
                      </td>
                    ))}
                    <td className="p-2">
                      <button
                        aria-label={`Delete ${testCase.id}`}
                        className="text-slate-400 hover:text-red-600"
                        onClick={() => setTestCases((current) => current.filter((_, i) => i !== index))}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
