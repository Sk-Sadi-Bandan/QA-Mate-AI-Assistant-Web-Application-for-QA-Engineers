import type { BugReport } from "./report";
import { RUN_KEY, type Run, type RunItem } from "./run";
import { writeStored } from "./sync";

export const BUG_KEY = "qa-mate:bug-report";
export const RUN_HISTORY_KEY = "qa-mate:run-history";
export const BUG_HISTORY_KEY = "qa-mate:bug-history";
export const MAX_SAVED_RUNS = 20;
export const MAX_SAVED_BUGS = 50;
/** database er 1.5M limit er niche thake */
const MAX_LENGTH = 1_000_000;

export type SavedRun = { savedAt: string; run: Run };
export type SavedBug = { savedAt: string; report: BugReport };

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

const list = <T>(value: unknown) => (Array.isArray(value) ? (value as T[]) : []);
export const readRuns = () => list<SavedRun>(read(RUN_HISTORY_KEY)).filter((entry) => Array.isArray(entry?.run?.items));
export const readBugs = () => list<SavedBug>(read(BUG_HISTORY_KEY)).filter((entry) => !!entry?.report);

export function currentRun() {
  const run = read(RUN_KEY) as Run | null;
  return run && Array.isArray(run.items) && run.items.length ? run : null;
}
export const currentBug = () => read(BUG_KEY) as BugReport | null;

/** notun gulo upore; beshi hoye gele sobcheye purono gulo bad */
function save<T>(key: string, entries: T[], max: number) {
  let kept = entries.slice(0, max);
  while (kept.length > 1 && JSON.stringify(kept).length > MAX_LENGTH) kept = kept.slice(0, -1);
  writeStored(key, JSON.stringify(kept));
}

/** kono result, note ba summary na thakle rakhar kichu nai */
export const worthSaving = (run: Run | null) =>
  !!run && (!!run.summary || run.items.some((item) => item.status !== "Not Run" || !!item.note));

/** false mane save kora jay ni (browser storage bhorti), tokhon purono ta muche fela jabe na */
export function archiveRun(run: Run | null): boolean {
  if (!run || !worthSaving(run)) return true;
  try {
    const others = readRuns().filter((entry) => entry.run.startedAt !== run.startedAt);
    save(RUN_HISTORY_KEY, [{ savedAt: new Date().toISOString(), run }, ...others], MAX_SAVED_RUNS);
    return true;
  } catch {
    return false;
  }
}

export function archiveBug(report: BugReport | null): boolean {
  if (!report) return true;
  try {
    const text = JSON.stringify(report);
    const others = readBugs().filter((entry) => JSON.stringify(entry.report) !== text);
    save(BUG_HISTORY_KEY, [{ savedAt: new Date().toISOString(), report }, ...others], MAX_SAVED_BUGS);
    return true;
  } catch {
    return false;
  }
}

export const deleteRunEntry = (entry: SavedRun) =>
  save(RUN_HISTORY_KEY, readRuns().filter((item) => item.savedAt !== entry.savedAt || item.run.startedAt !== entry.run.startedAt), MAX_SAVED_RUNS);

export const deleteBugEntry = (entry: SavedBug) =>
  save(BUG_HISTORY_KEY, readBugs().filter((item) => item.savedAt !== entry.savedAt), MAX_SAVED_BUGS);

/** history theke ber kore current banay; ager current ta history te jay */
export function reopenRun(entry: SavedRun): boolean {
  if (!archiveRun(currentRun())) return false;
  writeStored(RUN_KEY, JSON.stringify(entry.run));
  deleteRunEntry(entry);
  return true;
}

export function reopenBug(entry: SavedBug): boolean {
  if (!archiveBug(currentBug())) return false;
  writeStored(BUG_KEY, JSON.stringify(entry.report));
  deleteBugEntry(entry);
  return true;
}

const isProblem = (item: RunItem) => item.status === "Fail" || item.status === "Blocked";

/** duto run er eki test (group + title) gulor result koto ta bodlalo */
export function compareRuns(older: Run, newer: Run) {
  const key = (item: RunItem) => `${item.group}|${item.title.trim().toLowerCase()}`;
  const pool = new Map<string, RunItem[]>();
  older.items.forEach((item) => pool.set(key(item), [...(pool.get(key(item)) ?? []), item]));

  const broken: { item: RunItem; before: RunItem["status"] }[] = [];
  const fixed: typeof broken = [];
  const other: typeof broken = [];
  let shared = 0;

  for (const item of newer.items) {
    const match = pool.get(key(item))?.shift();
    if (!match) continue;
    shared += 1;
    if (match.status === item.status) continue;
    const change = { item, before: match.status };
    if (isProblem(item) && !isProblem(match)) broken.push(change);
    else if (item.status === "Pass" && isProblem(match)) fixed.push(change);
    else other.push(change);
  }

  return { shared, broken, fixed, other, onlyOlder: older.items.length - shared, onlyNewer: newer.items.length - shared };
}

export const formatDate = (iso: string, withTime = true) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    ...(withTime ? { year: "numeric", hour: "2-digit", minute: "2-digit" } : {}),
  });
};
