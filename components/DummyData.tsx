"use client";

import { useState } from "react";
import { downloadFrom, saveFile } from "@/lib/client";
import { DUMMY_FIELDS, makeRecords, type DummyField } from "@/lib/dummy";

const PREVIEW_ROWS = 10;
const ALL_FIELDS = Object.keys(DUMMY_FIELDS) as DummyField[];

export default function DummyData() {
  const [fields, setFields] = useState<DummyField[]>(["id", "name", "email", "phone"]);
  const [count, setCount] = useState(20);
  const [table, setTable] = useState<{ columns: string[]; rows: string[][] } | null>(null);
  const [error, setError] = useState("");

  function generate(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    // checkbox er order noy, fixed order e column boshe
    const chosen = ALL_FIELDS.filter((field) => fields.includes(field));
    setTable({ columns: chosen.map((field) => DUMMY_FIELDS[field].label), rows: makeRecords(chosen, count) });
  }

  async function download(format: "xlsx" | "csv") {
    setError("");
    try {
      await downloadFrom("/api/data/export", { format, ...table }, `dummy-data.${format}`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function downloadJson() {
    const records = table!.rows.map((row) => Object.fromEntries(table!.columns.map((column, i) => [column, row[i]])));
    saveFile(new Blob([JSON.stringify(records, null, 2)], { type: "application/json" }), "dummy-data.json");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        <fieldset>
          <legend className="text-sm font-medium">Columns</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {ALL_FIELDS.map((field) => (
              <label key={field} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={fields.includes(field)}
                  onChange={(e) => setFields((current) => (e.target.checked ? [...current, field] : current.filter((f) => f !== field)))}
                />
                {DUMMY_FIELDS[field].label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2 whitespace-nowrap">
            How many rows?
            <input type="number" className="field w-28" required min={1} max={1000} value={count || ""} onChange={(e) => setCount(Number(e.target.value))} />
          </label>
          <button className="button-primary ml-auto" disabled={fields.length === 0}>Create Records</button>
        </div>
        <p className="text-xs text-slate-400">
          Created in your browser without AI. Phone numbers are random and may belong to real people, so never call or send SMS to them.
        </p>
      </form>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {table && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">{table.rows.length} records</h2>
            <button className="button" onClick={() => download("xlsx")}>Download Excel</button>
            <button className="button" onClick={() => download("csv")}>Download CSV</button>
            <button className="button" onClick={downloadJson}>Download JSON</button>
          </div>
          <p className="text-xs text-slate-500">
            Showing the first {Math.min(PREVIEW_ROWS, table.rows.length)} rows. Excel may remove a leading zero when it opens a CSV file, so use the Excel download for phone numbers.
          </p>
          <div className="relative overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>{table.columns.map((column) => <th key={column} className="p-2">{column}</th>)}</tr>
              </thead>
              <tbody>
                {table.rows.slice(0, PREVIEW_ROWS).map((row, index) => (
                  <tr key={index} className="border-t border-slate-200">
                    {row.map((cell, i) => <td key={i} className="p-2">{cell}</td>)}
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
