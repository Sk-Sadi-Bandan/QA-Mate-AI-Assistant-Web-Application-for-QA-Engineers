import type { RunItem } from "@/lib/run";

// rong chara-o chinno ar naam diye bujha jay. board = kalo board er upor, light = shada card er upor
export const RESULTS = [
  { key: "pass", label: "Pass", mark: "✓", board: "bg-green-500 text-slate-950", light: "bg-green-600 text-white", bar: "bg-green-600" },
  { key: "fail", label: "Fail", mark: "✕", board: "bg-red-500 text-white", light: "bg-red-600 text-white", bar: "bg-red-600" },
  { key: "blocked", label: "Blocked", mark: "!", board: "bg-amber-400 text-slate-950", light: "bg-amber-500 text-slate-950", bar: "bg-amber-500" },
  { key: "notRun", label: "Not Run", mark: "–", board: "bg-slate-700 text-slate-300", light: "bg-slate-200 text-slate-700", bar: "bg-slate-300" },
] as const;

export const SEVERITY_CHIP: Record<string, string> = {
  Critical: "bg-red-100 text-red-800",
  Major: "bg-orange-100 text-orange-800",
  Minor: "bg-amber-100 text-amber-800",
  Trivial: "bg-slate-100 text-slate-700",
};

export const chip = "rounded-full px-2.5 py-0.5 text-xs font-medium";

export const resultOf = (status: RunItem["status"]) => RESULTS.find((result) => result.label === status) ?? RESULTS[3];

export function Mark({ result, tone = "light" }: { result: (typeof RESULTS)[number]; tone?: "light" | "board" }) {
  return (
    <span aria-hidden="true" className={`flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${result[tone]}`}>
      {result.mark}
    </span>
  );
}
