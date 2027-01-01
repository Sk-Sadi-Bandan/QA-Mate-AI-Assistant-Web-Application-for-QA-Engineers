import { askConfirm } from "@/components/ConfirmDialog";
import { checkLocked } from "./events";
import { DATA_KEYS, DATA_NAMES, type DataKey } from "./data-keys";

/**
 * App age moto browser (localStorage) theke pore ar lekhe.
 * Database thakle ei file duto ke mile rakhe.
 */
export type SyncState = "off" | "loading" | "local" | "saving" | "saved" | "error";

/** shesh bar database er sathe ki mile chilo tar choto hash */
const SYNCED_KEY = "qa-mate:synced";
const EMPTY = "null";
const DELAY = 800;

let state: SyncState = "off";
let active = false;
let session = 0;
let flushing = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const dirty = new Set<DataKey>();
const listeners = new Set<() => void>();

export const getSyncState = () => state;
export function subscribeSync(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function setState(next: SyncState) {
  if (state === next) return;
  state = next;
  listeners.forEach((listener) => listener());
}

const isDataKey = (key: string): key is DataKey => (DATA_KEYS as string[]).includes(key);

function readLocal(key: string) {
  const text = localStorage.getItem(key);
  return text === null || text === "[]" ? EMPTY : text;
}

function putLocal(key: string, value: string) {
  if (value === EMPTY || value === "[]") localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

/** Sob save ei function diye hoy */
export function writeStored(key: string, value: string | null) {
  const next = value === null || value === "[]" ? EMPTY : value;
  if (readLocal(key) === next) return;
  putLocal(key, next);
  if (!active || !isDataKey(key)) return;
  dirty.add(key);
  setState("saving");
  clearTimeout(timer);
  timer = setTimeout(flush, DELAY);
}

const hash = (text: string) =>
  `${text.length}:${Array.from(text).reduce((sum, char) => (sum * 31 + char.codePointAt(0)!) | 0, 7)}`;

function readSynced(): Partial<Record<DataKey, string>> {
  try {
    return JSON.parse(localStorage.getItem(SYNCED_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function markSynced(key: DataKey, value: string) {
  try {
    localStorage.setItem(SYNCED_KEY, JSON.stringify({ ...readSynced(), [key]: hash(value) }));
  } catch {}
}

async function send(key: DataKey, value: string) {
  try {
    const body = JSON.stringify({ key, value });
    const response = await fetch("/api/store", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body,
      // tab bondho korleo choto request ta sesh hoy
      keepalive: body.length < 20_000,
    });
    checkLocked(response);
    return response.ok;
  } catch {
    return false;
  }
}

/** Joma thaka change gulo ekta ekta kore pathay */
export async function flush() {
  if (!active || flushing) return;
  clearTimeout(timer);
  flushing = true;
  const failed: DataKey[] = [];
  for (const key of dirty) {
    dirty.delete(key);
    const value = readLocal(key);
    setState("saving");
    if (await send(key, value)) markSynced(key, value);
    else failed.push(key);
  }
  flushing = false;
  failed.forEach((key) => dirty.add(key));
  if (active) setState(failed.length ? "error" : "saved");
}

export function stopSync() {
  session += 1;
  active = false;
  dirty.clear();
  clearTimeout(timer);
  setState("off");
}

/** Database theke ane ar browser er sathe milay. Browser er data bodlale true. */
export async function startSync(): Promise<boolean> {
  const current = ++session;
  active = false;
  dirty.clear();
  setState("loading");
  try {
    const response = await fetch("/api/store", { cache: "no-store" });
    if (current !== session) return false;
    checkLocked(response);
    const result = await response.json();
    if (current !== session) return false;
    if (!response.ok) throw new Error(result?.error);
    if (!result.configured) {
      setState("local");
      return false;
    }

    const remote = result.data as Record<string, string>;
    const synced = readSynced();
    const upload: DataKey[] = [];
    const download: DataKey[] = [];
    const conflicts: DataKey[] = [];

    for (const key of DATA_KEYS) {
      const local = readLocal(key);
      const server = remote[key];
      if (server === undefined) {
        // database ekhono khali: browser er purono data tule dey
        if (local !== EMPTY) upload.push(key);
      } else if (server === local) markSynced(key, local);
      else if (synced[key] === hash(local)) download.push(key);
      else if (synced[key] === hash(server)) upload.push(key);
      else if (synced[key] !== undefined) upload.push(key);
      else if (local === EMPTY) download.push(key);
      else conflicts.push(key);
    }

    if (conflicts.length) {
      const names = conflicts.map((key) => DATA_NAMES[key]).join(", ");
      const keep = await askConfirm(
        `This browser and the database have different saved work: ${names}. Which copy do you want to keep?`,
        { action: "This browser", cancel: "Database" },
      );
      if (current !== session) return false;
      if (keep) upload.push(...conflicts);
      else {
        // bhul kore chaple jeno ferot pawa jay
        conflicts.forEach((key) => localStorage.setItem(`qa-mate:backup:${key}`, readLocal(key)));
        download.push(...conflicts);
      }
    }

    for (const key of download) {
      putLocal(key, remote[key]);
      markSynced(key, remote[key]);
    }

    active = true;
    upload.forEach((key) => dirty.add(key));
    if (dirty.size) await flush();
    else setState("saved");
    return download.length > 0;
  } catch {
    if (current === session) setState("error");
    return false;
  }
}
