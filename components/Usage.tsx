"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccess } from "@/components/Access";
import Icon from "@/components/Icon";
import type { Payment } from "@/lib/billing";
import { LIMIT_EVENT, USAGE_EVENT } from "@/lib/events";
import type { UsageModule } from "@/lib/usage-modules";

export type Usage =
  | { enabled: false }
  | { enabled: true; freeLimit: number; price: number; packRequests: number; freeLeft: number; paidLeft: number; payments: Payment[]; modules: Partial<Record<UsageModule, { total: number; today: number }>> };

/** Baki request er hisab; AI request er por nijei notun hoy. Guest er jonno null. */
export function useUsage() {
  const { status } = useAccess();
  const [usage, setUsage] = useState<Usage | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/usage", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error);
      setUsage(data);
      setError("");
    } catch {
      setError("Could not load your balance. Refresh the page to try again.");
    }
  }, []);

  useEffect(() => {
    if (status !== "unlocked") return setUsage(null);
    load();
    window.addEventListener(USAGE_EVENT, load);
    return () => window.removeEventListener(USAGE_EVENT, load);
  }, [status, load]);

  return { usage, error };
}

/** Sidebar e baki request dekhay */
export function UsageLink() {
  const { usage } = useUsage();
  const pathname = usePathname();
  const { status } = useAccess();
  if (status === "unlocked" && usage && !usage.enabled) return null;

  const data = usage?.enabled ? usage : null;
  const left = data ? data.freeLeft + data.paidLeft : null;
  // bar: indigo = free, sobuj = kena; kom kena thakle ek pack er jayga dhora hoy
  const room = data ? data.freeLimit + Math.max(data.paidLeft, data.packRequests) : 1;
  const active = pathname === "/billing";

  return (
    <Link
      href="/billing"
      aria-current={active ? "page" : undefined}
      className={`mb-3 block rounded-xl border p-3 text-xs hover:border-slate-500 ${active ? "border-indigo-400 bg-slate-800" : "border-slate-700 bg-slate-800/40"}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-semibold text-white">
          <Icon name="wallet" />
          Billing
        </span>
        {left !== null && <span className={left === 0 ? "font-semibold text-amber-300" : "text-slate-300"}>{left} requests left</span>}
      </span>
      {data && (
        <span aria-hidden="true" className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-slate-700">
          <span className="bg-indigo-400" style={{ width: `${(data.freeLeft / room) * 100}%` }} />
          <span className="bg-emerald-400" style={{ width: `${(data.paidLeft / room) * 100}%` }} />
        </span>
      )}
    </Link>
  );
}

/** Request shesh hole popup */
export function LimitDialog() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const { usage } = useUsage();
  const data = usage?.enabled ? usage : null;

  useEffect(() => {
    const open = () => !dialog.current?.open && dialog.current?.showModal();
    window.addEventListener(LIMIT_EVENT, open);
    return () => window.removeEventListener(LIMIT_EVENT, open);
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="limit-title"
      className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-2xl bg-white text-center text-slate-900 shadow-2xl backdrop:bg-slate-900/60"
    >
      <div className="bg-slate-900 px-6 pb-5 pt-6 text-white">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
          <Icon name="wallet" className="size-6" />
        </span>
        <h2 id="limit-title" className="mt-3 text-lg font-bold">No AI requests left</h2>
        <p className="mt-1 text-sm text-slate-300">You have used today&apos;s free requests.</p>
      </div>
      <div className="space-y-4 p-6">
        {data && (
          <p className="text-sm text-slate-600">
            Get <strong className="text-slate-900">{data.packRequests} more requests</strong> for{" "}
            <strong className="text-slate-900">{data.price} BDT</strong>, or wait until the free ones renew at midnight.
          </p>
        )}
        <div className="flex gap-2">
          <button className="button flex-1" onClick={() => dialog.current?.close()}>Not now</button>
          <button
            className="button-primary flex-1"
            onClick={() => {
              dialog.current?.close();
              router.push("/billing");
            }}
          >
            Buy more
          </button>
        </div>
      </div>
    </dialog>
  );
}
