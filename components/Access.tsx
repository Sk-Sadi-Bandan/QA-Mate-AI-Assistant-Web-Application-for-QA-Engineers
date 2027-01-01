"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from "react";
import Icon from "@/components/Icon";
import { LOCKED_EVENT, postJson } from "@/lib/client";

type Status = "loading" | "locked" | "unlocked";
type Access = { status: Status; mode: string; askPassword: () => void; lock: () => void };

const AccessContext = createContext<Access>({ status: "loading", mode: "", askPassword: () => {}, lock: () => {} });

export const useAccess = () => useContext(AccessContext);

export function AccessProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [mode, setMode] = useState("");
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fetch("/api/access")
      .then((response) => response.json())
      .then((data) => {
        setMode(data.mode);
        setStatus(data.unlocked ? "unlocked" : "locked");
      })
      .catch(() => setStatus("locked"));

    // session shesh hole API 401 dey, tokhon abar guest mode
    const onLocked = () => setStatus("locked");
    window.addEventListener(LOCKED_EVENT, onLocked);
    return () => window.removeEventListener(LOCKED_EVENT, onLocked);
  }, []);

  useEffect(() => {
    if (asking && !dialog.current?.open) dialog.current?.showModal();
    if (!asking && dialog.current?.open) dialog.current.close();
  }, [asking]);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await postJson("/api/access", { password });
      setStatus("unlocked");
      setAsking(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function lock() {
    await fetch("/api/access", { method: "DELETE" }).catch(() => {});
    setStatus("locked");
  }

  return (
    <AccessContext.Provider value={{ status, mode, askPassword: () => setAsking(true), lock }}>
      {children}
      <dialog
        ref={dialog}
        onClose={() => {
          setAsking(false);
          setPassword("");
          setError("");
        }}
        aria-labelledby="password-title"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
      >
        <form onSubmit={unlock} className="space-y-4">
          <h2 id="password-title" className="flex items-center gap-2 text-lg font-bold">
            <Icon name="lock" className="size-5 text-indigo-600" />
            Password required
          </h2>
          <p className="text-sm text-slate-500">Guests can view every feature. Enter the password to use them.</p>
          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              maxLength={200}
              className="field mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="button" onClick={() => setAsking(false)}>Cancel</button>
            <button className="button-primary" disabled={busy || !password.trim()}>{busy ? "Checking" : "Unlock"}</button>
          </div>
        </form>
      </dialog>
    </AccessContext.Provider>
  );
}

const CONTROLS = "button, input, textarea, select, label, a[download]";

/** Guest page dekhte ar tab bodlate pare; onno kichu chapte gele password chay */
export function GuestGate({ children }: { children: ReactNode }) {
  const { status, mode, askPassword } = useContext(AccessContext);
  const open = status === "unlocked";

  const isControl = (target: EventTarget) =>
    target instanceof Element && !target.closest('[role="tab"]') && !!target.closest(CONTROLS);

  function stop(event: SyntheticEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (status === "locked") askPassword();
  }

  // Ctrl+V window te shune, tai oikhanei atkate hoy
  useEffect(() => {
    if (open) return;
    function onPaste(event: ClipboardEvent) {
      if (event.target instanceof Element && event.target.closest("dialog")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (status === "locked") askPassword();
    }
    window.addEventListener("paste", onPaste, true);
    return () => window.removeEventListener("paste", onPaste, true);
  });

  return (
    <div style={{ "--guest-bar": status === "locked" ? "5rem" : "0px" } as CSSProperties}>
      {status === "locked" && (
        <div className="mb-4 flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 print:hidden">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="lock" />
            {mode === "blocked" ? "Guest mode: the app password is not set up on the server." : "Guest mode: you can view every feature. Enter the password to use them."}
          </p>
          <button className="button-primary" onClick={askPassword}>Enter password</button>
        </div>
      )}
      <div
        onClickCapture={(e) => !open && isControl(e.target) && stop(e)}
        onMouseDownCapture={(e) => !open && isControl(e.target) && e.preventDefault()}
        onKeyDownCapture={(e) => {
          const typing = !e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || ["Enter", "Backspace", "Delete"].includes(e.key));
          if (!open && typing && isControl(e.target)) stop(e);
        }}
        onChangeCapture={(e) => !open && e.stopPropagation()}
        onSubmitCapture={(e) => !open && stop(e)}
        onDragOverCapture={(e) => {
          if (open) return;
          e.preventDefault();
          e.stopPropagation();
        }}
        onDropCapture={(e) => !open && stop(e)}
      >
        {children}
      </div>
    </div>
  );
}

export function LockButton() {
  const { status, mode, lock } = useContext(AccessContext);
  if (status !== "unlocked" || mode !== "password") return null;

  return (
    <button className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium hover:bg-slate-800" onClick={lock}>
      <Icon name="lock" />
      Lock app
    </button>
  );
}
