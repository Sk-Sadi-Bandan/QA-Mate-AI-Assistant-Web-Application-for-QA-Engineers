"use client";

import { useEffect, useRef, useState } from "react";

type Options = { action?: string; cancel?: string; danger?: boolean; hideCancel?: boolean };
type Request = Options & { message: string; resolve: (ok: boolean) => void };

let show: ((request: Request) => void) | null = null;

/** Browser er confirm() er bodole app er nijer popup; OK dile true */
export function askConfirm(message: string, options: Options = {}) {
  return new Promise<boolean>((resolve) => {
    if (show) show({ ...options, message, resolve });
    else resolve(window.confirm(message));
  });
}

/** layout e ekbar boshano thake */
export default function ConfirmDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    show = setRequest;
    return () => {
      show = null;
    };
  }, []);

  useEffect(() => {
    if (!request || !dialog.current) return;
    // Esc chaple ager "ok" jate theke na jay
    dialog.current.returnValue = "";
    dialog.current.showModal();
  }, [request]);

  function handleClose() {
    request?.resolve(dialog.current?.returnValue === "ok");
    setRequest(null);
  }

  return (
    <dialog
      ref={dialog}
      onClose={handleClose}
      aria-labelledby="confirm-message"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
    >
      <form method="dialog" className="space-y-5">
        <p id="confirm-message" className="text-base font-medium">{request?.message}</p>
        <div className="flex justify-end gap-2">
          {!request?.hideCancel && <button className="button" value="cancel">{request?.cancel ?? "Cancel"}</button>}
          <button
            value="ok"
            className={request?.danger ? "rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700" : "button-primary"}
          >
            {request?.action ?? "Continue"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
