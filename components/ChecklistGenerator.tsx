"use client";

import { askConfirm } from "@/components/ConfirmDialog";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ModuleHeader from "@/components/ModuleHeader";
import { CHECKLIST_KEY, CHECKLIST_TYPES, type ChecklistItem } from "@/lib/checklist";
import { downloadFrom, postJson, useStored } from "@/lib/client";
import { runFromChecklist } from "@/lib/run";
import { startRun } from "@/lib/start-run";
import { PRIORITIES } from "@/lib/testcase";

export default function ChecklistGenerator() {
  const router = useRouter();
  const [moduleName, setModuleName] = useState("");
  const [requirement, setRequirement] = useState("");
  const [type, setType] = useState<string>(CHECKLIST_TYPES[0]);
  const [items, setItems] = useStored<ChecklistItem[]>(CHECKLIST_KEY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    if (items?.length && !(await askConfirm("This will replace your current checklist. Continue?", { action: "Replace" }))) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const data = await postJson("/api/checklist", { requirement, moduleName, type });
      setItems(data.items);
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
      await downloadFrom("/api/checklist/export", { format, items }, `checklist.${format}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const update = (index: number, changes: Partial<ChecklistItem>) =>
    setItems((current) => (current ?? []).map((item, i) => (i === index ? { ...item, ...changes } : item)));

  function addRow() {
    setItems((current) => {
      const list = current ?? [];
      const last = Math.max(0, ...list.map((item) => Number(item.id.replace(/\D/g, "")) || 0));
      const section = list.at(-1)?.section ?? "";
      return [...list, { id: `CL-${String(last + 1).padStart(3, "0")}`, section, check: "", priority: "Medium" }];
    });
  }

  async function execute() {
    if (await startRun(runFromChecklist(items ?? []))) router.push("/execution");
  }

  async function clearAll() {
    if (await askConfirm("Delete this checklist?", { action: "Delete", danger: true })) setItems(null);
  }

  return (
    <div className="space-y-6">
      <ModuleHeader id="checklist" description="Describe a feature and AI will write a testing checklist for it." />

      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <label className="block text-sm font-medium">
          Module name <span className="font-normal text-slate-400">(optional)</span>
          <input className="field mt-1" value={moduleName} maxLength={100} onChange={(e) => setModuleName(e.target.value)} placeholder="Checkout" />
        </label>
        <label className="block text-sm font-medium">
          Feature / Screen description
          <textarea
            className="field mt-1 min-h-28"
            required
            minLength={10}
            maxLength={10000}
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="Checkout page: cart summary, delivery address, coupon code, payment by card or cash on delivery."
          />
        </label>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2 whitespace-nowrap">
            Checklist type
            <select className="field w-36" value={type} onChange={(e) => setType(e.target.value)}>
              {CHECKLIST_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <button className="button-primary ml-auto" disabled={loading}>
            {loading ? "Generating..." : "Generate Checklist"}
          </button>
        </div>
        <p className="text-xs text-slate-400">With a free Gemini key, do not paste real or confidential client data.</p>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {loading && (
        <p role="status" className="animate-pulse text-center text-sm text-slate-500">QA Mate is writing the checklist...</p>
      )}
      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {!!items?.length && !loading && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">{items.length} checks</h2>
            <button className="button" onClick={addRow}>+ Row</button>
            <button className="button" onClick={() => download("xlsx")}>Download Excel</button>
            <button className="button" onClick={() => download("csv")}>Download CSV</button>
            <button className="button text-red-600" onClick={clearAll}>Clear</button>
            <button className="button-primary" onClick={execute}>Start Execution</button>
          </div>
          <p className="text-xs text-slate-500">Click any cell to edit it. AI can make mistakes, so review the checklist before using it.</p>

          <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[720px] table-fixed text-left">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>
                  <th className="w-20 p-2">ID</th>
                  <th className="w-[22%] p-2">Section</th>
                  <th className="p-2">Check</th>
                  <th className="w-28 p-2">Priority</th>
                  <th className="w-10 p-2"><span className="sr-only">Delete</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id} className="border-t border-slate-200 align-top">
                    <td className="p-2 text-sm font-medium">{item.id}</td>
                    <td className="p-1">
                      <textarea aria-label={`${item.id} Section`} rows={1} maxLength={300} className="cell field-sizing-content" value={item.section} onChange={(e) => update(index, { section: e.target.value })} />
                    </td>
                    <td className="p-1">
                      <textarea aria-label={`${item.id} Check`} rows={1} maxLength={2000} className="cell field-sizing-content" value={item.check} onChange={(e) => update(index, { check: e.target.value })} />
                    </td>
                    <td className="p-1">
                      <select aria-label={`${item.id} Priority`} className="cell" value={item.priority} onChange={(e) => update(index, { priority: e.target.value as ChecklistItem["priority"] })}>
                        {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </td>
                    <td className="p-2">
                      <button aria-label={`Delete ${item.id}`} className="text-slate-400 hover:text-red-600" onClick={() => setItems(items.filter((_, i) => i !== index))}>✕</button>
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
