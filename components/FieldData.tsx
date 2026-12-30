"use client";

import { useState } from "react";
import { askConfirm } from "@/components/ConfirmDialog";
import { downloadFrom, postJson, saveFile, useStored } from "@/lib/client";
import { DATA_CATEGORIES, FIELD_DATA_KEY, charCount, type DataItem } from "@/lib/test-data";

type Stored = { field: string; items: DataItem[] };

export default function FieldData() {
  const [field, setField] = useState("");
  const [rules, setRules] = useState("");
  const [categories, setCategories] = useState<string[]>([...DATA_CATEGORIES]);
  const [data, setData] = useStored<Stored>(FIELD_DATA_KEY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(-1);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    if (data && !(await askConfirm("This will replace your current test data. Continue?", { action: "Replace" }))) return;
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const result = await postJson("/api/test-data", { field, rules, categories });
      setData({ field: field.trim(), items: result.items });
      if (result.fallbackModel) setNotice(`The main model was busy, so ${result.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function copy(value: string, index: number) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(index);
      setTimeout(() => setCopied(-1), 2000);
    } catch {
      setError("Could not copy. Use a download instead.");
    }
  }

  async function download(format: "xlsx" | "csv") {
    setError("");
    try {
      const columns = ["Category", "Value", "Length", "Description", "Expected"];
      const rows = data!.items.map((item) => [item.category, item.value, String(charCount(item.value)), item.description, item.expected]);
      await downloadFrom("/api/data/export", { format, columns, rows }, `test-data.${format}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const downloadJson = () => saveFile(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "test-data.json");

  async function clear() {
    if (await askConfirm("Delete this test data?", { action: "Delete", danger: true })) setData(null);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <label className="block text-sm font-medium">
          Field name
          <input className="field mt-1" required minLength={2} maxLength={100} value={field} onChange={(e) => setField(e.target.value)} placeholder="Password" />
        </label>
        <label className="block text-sm font-medium">
          Validation rules <span className="font-normal text-slate-400">(optional)</span>
          <textarea
            className="field mt-1 min-h-20"
            maxLength={3000}
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="8-20 characters, at least 1 uppercase letter, 1 number and 1 symbol. No spaces."
          />
        </label>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
          <fieldset className="flex flex-wrap items-center gap-4">
            <legend className="sr-only">Categories</legend>
            {DATA_CATEGORIES.map((category) => (
              <label key={category} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={categories.includes(category)}
                  onChange={(e) => setCategories((current) => (e.target.checked ? [...current, category] : current.filter((c) => c !== category)))}
                />
                {category}
              </label>
            ))}
          </fieldset>
          <button className="button-primary ml-auto" disabled={loading || categories.length === 0}>
            {loading ? "Generating..." : "Generate Data"}
          </button>
        </div>
      </form>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p role="status" className="animate-pulse text-center text-sm text-slate-500">QA Mate is preparing test data...</p>}
      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {data && !loading && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">{data.items.length} values for {data.field}</h2>
            <button className="button" onClick={() => download("xlsx")}>Download Excel</button>
            <button className="button" onClick={() => download("csv")}>Download CSV</button>
            <button className="button" onClick={downloadJson}>Download JSON</button>
            <button className="button text-red-600" onClick={clear}>Clear</button>
          </div>
          <p className="text-xs text-slate-500">
            Use Copy to get the exact value, including spaces. Check the expected result against your real rules.
          </p>
          <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[760px] table-fixed text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>
                  <th className="w-32 p-2">Category</th>
                  <th className="p-2">Value</th>
                  <th className="w-20 p-2">Length</th>
                  <th className="p-2">Description</th>
                  <th className="w-24 p-2">Expected</th>
                  <th className="w-20 p-2"><span className="sr-only">Copy</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item, index) => (
                  <tr key={index} className="border-t border-slate-200 align-top">
                    <td className="p-2">{item.category}</td>
                    <td className="p-2">
                      {item.value === "" ? (
                        <span className="italic text-slate-400">(empty)</span>
                      ) : (
                        <code className="block max-h-24 overflow-y-auto whitespace-pre-wrap break-all rounded bg-slate-100 px-1">{item.value}</code>
                      )}
                      {item.value !== item.value.trim() && <span className="text-xs text-amber-700">has leading or trailing spaces</span>}
                    </td>
                    <td className="p-2">{charCount(item.value)}</td>
                    <td className="break-words p-2">{item.description}</td>
                    <td className={`p-2 font-medium ${item.expected === "Accept" ? "text-green-600" : "text-red-600"}`}>{item.expected}</td>
                    <td className="p-2">
                      <button className="text-indigo-700 hover:underline" onClick={() => copy(item.value, index)}>{copied === index ? "Copied" : "Copy"}</button>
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
