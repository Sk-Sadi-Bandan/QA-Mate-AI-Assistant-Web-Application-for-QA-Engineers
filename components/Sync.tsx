"use client";

import { Fragment, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useAccess } from "@/components/Access";
import Icon from "@/components/Icon";
import { flush, getSyncState, startSync, stopSync, subscribeSync } from "@/lib/sync";

const useSyncState = () => useSyncExternalStore(subscribeSync, getSyncState, () => "off" as const);

// database theke notun data ashle page abar load korar signal
const reloadListeners = new Set<() => void>();
async function sync() {
  if (await startSync()) reloadListeners.forEach((reload) => reload());
}

/** Password deoar por database er data ane; anar somoy page e kichu chapa jay na */
export function SyncGate({ children }: { children: ReactNode }) {
  const { status } = useAccess();
  const state = useSyncState();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const reload = () => setVersion((current) => current + 1);
    reloadListeners.add(reload);
    return () => {
      reloadListeners.delete(reload);
    };
  }, []);

  useEffect(() => {
    if (status !== "unlocked") return;
    sync();
    const onHidden = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("online", flush);
      document.removeEventListener("visibilitychange", onHidden);
      stopSync();
    };
  }, [status]);

  const loading = state === "loading";
  return (
    <div inert={loading} className={loading ? "opacity-60" : undefined}>
      <Fragment key={version}>{children}</Fragment>
    </div>
  );
}

const LABELS = {
  loading: "Loading saved work...",
  local: "Saved in this browser only",
  saving: "Saving...",
  saved: "Saved to database",
  error: "Not saved to database",
};

export function SyncStatus() {
  const state = useSyncState();
  if (state === "off") return null;

  return (
    <p role="status" className={`mt-2 flex items-center justify-center gap-2 text-xs ${state === "error" ? "text-amber-400" : "text-slate-400"}`}>
      <Icon name="database" />
      {LABELS[state]}
      {state === "error" && (
        <button className="font-semibold underline" onClick={sync}>
          Retry
        </button>
      )}
    </p>
  );
}
