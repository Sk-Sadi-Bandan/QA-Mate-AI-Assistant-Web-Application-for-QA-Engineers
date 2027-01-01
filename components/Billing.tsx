"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccess } from "@/components/Access";
import Icon, { type IconName } from "@/components/Icon";
import { useUsage } from "@/components/Usage";
import type { Payment } from "@/lib/billing";
import { postJson } from "@/lib/client";
import { MODULES } from "@/lib/modules";
import { USAGE_MODULES, type UsageModule } from "@/lib/usage-modules";

type Props = { freeLimit: number; price: number; packRequests: number; sandbox: boolean };

const RESULTS: Record<string, { title: string; text: string; icon: IconName; tone: string; badge: string }> = {
  success: { title: "Payment successful", text: "The requests were added to your balance.", icon: "check", tone: "border-emerald-200 bg-emerald-50", badge: "bg-emerald-600" },
  failed: { title: "Payment failed", text: "No requests were added. You can try again.", icon: "cross", tone: "border-red-200 bg-red-50", badge: "bg-red-600" },
  cancelled: { title: "Payment cancelled", text: "No requests were added.", icon: "cross", tone: "border-slate-200 bg-white", badge: "bg-slate-500" },
  held: { title: "Payment on hold", text: "SSLCommerz marked this payment as risky, so no requests were added.", icon: "alert", tone: "border-amber-200 bg-amber-50", badge: "bg-amber-500" },
  unverified: { title: "Payment not checked yet", text: "Do not pay again. Check the payment history after a few minutes.", icon: "alert", tone: "border-amber-200 bg-amber-50", badge: "bg-amber-500" },
};

const STATUS: Record<string, { label: string; dot: string; chip: string }> = {
  PAID: { label: "Paid", dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  PENDING: { label: "Not completed", dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800 ring-amber-200" },
  "ON HOLD": { label: "On hold", dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800 ring-amber-200" },
  FAILED: { label: "Failed", dot: "bg-red-500", chip: "bg-red-50 text-red-700 ring-red-200" },
  CANCELLED: { label: "Cancelled", dot: "bg-slate-400", chip: "bg-slate-50 text-slate-600 ring-slate-200" },
};

const FREE = ["Downloads to Excel and CSV", "Dummy data", "Image editing tools", "Running tests and marking results", "Dashboard and History"];

const TEST_CARD = "4111111111111111";
const MAX_SLOTS = 30;

/** Bangladesh er pore-r midnight porjonto koto somoy (UTC+6) */
function untilRenewal() {
  const day = 24 * 60 * 60 * 1000;
  const minutes = Math.ceil((day - ((Date.now() + 6 * 60 * 60 * 1000) % day)) / 60_000);
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Protita request ekta ghor: bhora = baki ache, khali = use hoye geche */
function Slots({ label, left, total, color, note }: { label: string; left: number | null; total: number; color: string; note: string }) {
  const shown = Math.min(total, MAX_SLOTS);
  return (
    <div className="grid gap-x-4 gap-y-2 border-t border-slate-700/70 py-4 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
      <p className="text-sm font-medium text-white">{label}</p>
      <div aria-hidden="true" className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: shown }, (_, i) => (
          <span key={i} className={`size-5 rounded-md ${left !== null && i < left ? color : "border border-dashed border-slate-600"}`} />
        ))}
        {total > shown && <span className="text-xs text-slate-400">+{total - shown} more</span>}
        {total === 0 && <span className="size-5 rounded-md border border-dashed border-slate-600" />}
      </div>
      <p className="text-sm text-slate-400">{note}</p>
    </div>
  );
}

function History({ payments }: { payments: Payment[] }) {
  const columns = "sm:grid sm:grid-cols-[1.2fr_2fr_0.8fr_0.8fr_8rem] sm:items-center sm:gap-3";
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <h2 className="border-b border-slate-200 px-5 py-4 font-semibold">Payment history</h2>
      {payments.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">No payments yet. Your purchases will appear here.</p>
      ) : (
        <>
          <div aria-hidden="true" className={`hidden bg-slate-50 px-5 py-2 text-xs font-semibold text-slate-500 ${columns}`}>
            <span>Date</span>
            <span>Transaction ID</span>
            <span>Requests</span>
            <span>Amount</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-slate-100 text-sm">
            {payments.map((payment) => {
              const status = STATUS[payment.status] ?? STATUS.CANCELLED;
              return (
                <li key={payment.tranId} className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-5 py-3 hover:bg-slate-50 ${columns}`}>
                  <span className="text-slate-700">
                    {new Date(payment.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="order-5 col-span-2 break-all text-xs text-slate-500 sm:order-none sm:col-span-1">{payment.tranId}</span>
                  <span className="order-3 self-center text-slate-700 sm:order-none">
                    {payment.requests}
                    <span className="sm:hidden"> requests</span>
                  </span>
                  <span className="order-2 text-right font-semibold tabular-nums sm:order-none sm:text-left">{payment.amount} BDT</span>
                  <span className={`order-4 inline-flex w-fit items-center gap-1.5 justify-self-end sm:order-none rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset sm:justify-self-start ${status.chip}`}>
                    <span className={`size-1.5 rounded-full ${status.dot}`} />
                    {status.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

/** Kon module koita AI request niyeche */
function ModuleUsage({ modules }: { modules: Partial<Record<UsageModule, { total: number; today: number }>> | null }) {
  const rows = USAGE_MODULES.map((id) => ({ id, ...MODULES[id], total: modules?.[id]?.total ?? 0, today: modules?.[id]?.today ?? 0 }));
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const today = rows.reduce((sum, row) => sum + row.today, 0);
  const most = Math.max(1, ...rows.map((row) => row.total));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold">Requests used by module</h2>
          <p className="text-sm text-slate-500">Each AI action uses 1 request. Test Execution counts report summaries and questions.</p>
        </div>
        {modules && (
          <p className="text-sm text-slate-500">
            <strong className="text-lg tabular-nums text-slate-900">{total}</strong> in total,{" "}
            <strong className="text-lg tabular-nums text-slate-900">{today}</strong> today
          </p>
        )}
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {rows.map((row) => {
          const used = row.total > 0;
          return (
            <li key={row.id}>
              <Link
                href={row.href}
                className={`flex h-full flex-col justify-between gap-2.5 rounded-xl border p-3 hover:border-indigo-300 ${used ? "border-indigo-200 bg-indigo-50/40" : "border-slate-200"}`}
              >
                <span className="flex items-center gap-3">
                  <span className={`rounded-lg p-1.5 ${used ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                    <Icon name={row.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{row.name}</span>
                    <span className="block text-xs text-slate-500">
                      {!modules ? "-" : used ? `${row.today} today` : "Not used yet"}
                    </span>
                  </span>
                  <span className={`text-2xl font-bold tabular-nums ${used ? "text-indigo-700" : "text-slate-300"}`}>
                    {modules ? row.total : "-"}
                    <span className="sr-only"> {row.total === 1 ? "request" : "requests"}</span>
                  </span>
                </span>
                <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-indigo-500" style={{ width: `${(row.total / most) * 100}%` }} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-5 text-sm font-semibold">Always free</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {FREE.map((item) => (
          <li key={item} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function Billing({ freeLimit, price, packRequests, sandbox }: Props) {
  const { status } = useAccess();
  const { usage, error: loadError } = useUsage();
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [renewsIn, setRenewsIn] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setResult(new URLSearchParams(window.location.search).get("payment") ?? "");
    // payment page theke back chaple button abar chalu hoy
    const restore = () => setBusy(false);
    window.addEventListener("pageshow", restore);
    setRenewsIn(untilRenewal());
    const timer = setInterval(() => setRenewsIn(untilRenewal()), 30_000);
    return () => {
      window.removeEventListener("pageshow", restore);
      clearInterval(timer);
    };
  }, []);

  async function buy() {
    setError("");
    setResult("");
    setBusy(true);
    try {
      const data = await postJson("/api/pay", {});
      window.location.assign(data.url);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  async function copyCard() {
    try {
      await navigator.clipboard.writeText(TEST_CARD);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the card number.");
    }
  }

  const data = usage?.enabled ? usage : null;
  const off = !!usage && !usage.enabled;
  const banner = RESULTS[result];
  const total = data ? data.freeLeft + data.paidLeft : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center gap-3">
        <span className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
          <Icon name="wallet" className="size-6" />
        </span>
        <div className="mr-auto">
          <h1 className="text-2xl font-bold">Billing</h1>
          <p className="text-sm text-slate-500">Your AI request balance and payments.</p>
        </div>
        {sandbox && (
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <span className="size-1.5 rounded-full bg-amber-500" />
            Test mode
          </span>
        )}
      </header>

      {banner && (
        <div role="status" className={`flex items-center gap-3 rounded-2xl border p-4 ${banner.tone}`}>
          <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-white ${banner.badge}`}>
            <Icon name={banner.icon} className="size-5" />
          </span>
          <p className="text-sm">
            <span className="block font-semibold">{banner.title}</span>
            <span className="text-slate-600">{banner.text}</span>
          </p>
        </div>
      )}
      {loadError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{loadError}</p>}
      {off && (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          There is no limit right now because the database is not set up. Add DATABASE_URL to turn on the limit and payments.
        </p>
      )}

      {!off && (
        <section aria-label="Balance" className="rounded-2xl bg-slate-900 p-5 text-slate-300 md:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm">AI requests available</p>
              <p className="text-5xl font-bold tabular-nums text-white">{total ?? "-"}</p>
            </div>
            <p className="text-sm text-slate-400">
              {status === "locked" ? "Enter the password to see your balance." : renewsIn && `Free requests renew in ${renewsIn}`}
            </p>
          </div>
          <Slots
            label="Free today"
            left={data ? data.freeLeft : null}
            total={freeLimit}
            color="bg-indigo-400"
            note={data ? `${data.freeLeft} of ${freeLimit} left` : `${freeLimit} every day`}
          />
          <Slots
            label="Bought"
            left={data ? data.paidLeft : null}
            total={data?.paidLeft ?? 0}
            color="bg-emerald-400"
            note={data ? (data.paidLeft ? `${data.paidLeft} left` : "None yet") : "Never expire"}
          />
        </section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[22rem_1fr]">
        <section className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
          <div className="border-b border-indigo-100 bg-indigo-50 px-6 py-5">
            <h2 className="font-semibold text-indigo-900">Request pack</h2>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight">{price} BDT</span>
              <span className="text-sm text-slate-500">one time</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {packRequests} AI requests, {(price / packRequests).toFixed(2)} BDT each
            </p>
          </div>
          <div className="space-y-4 px-6 py-5">
            <ul className="space-y-2 text-sm text-slate-700">
              {["Bought requests never expire", "Used only after the free ones", "A failed request is not counted"].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <Icon name="check" className="size-4 text-emerald-600" />
                  {line}
                </li>
              ))}
            </ul>
            <button className="button-primary flex w-full items-center justify-center gap-2 py-3!" disabled={busy || off} onClick={buy}>
              <Icon name="lock" />
              {busy ? "Opening payment page..." : `Pay ${price} BDT`}
            </button>
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <p className="text-center text-xs text-slate-500">Secure checkout by SSLCommerz</p>

            {sandbox && (
              <details className="rounded-xl border border-amber-200 bg-amber-50 text-sm">
                <summary className="cursor-pointer px-3 py-2 font-medium text-amber-900">Test card details</summary>
                <div className="space-y-2 border-t border-amber-200 px-3 py-3 text-slate-700">
                  <p className="text-xs text-amber-900">No real money is taken in test mode.</p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold tabular-nums">{TEST_CARD.replace(/(\d{4})(?=\d)/g, "$1 ")}</span>
                    <button className="text-xs font-semibold text-indigo-700 hover:underline" onClick={copyCard}>{copied ? "Copied" : "Copy number"}</button>
                  </div>
                  <p className="text-xs">Expiry: any future date. CVV: 111. OTP: 111111 or 123456.</p>
                </div>
              </details>
            )}
          </div>
        </section>

        <ModuleUsage modules={data?.modules ?? null} />
      </div>

      {data && <History payments={data.payments} />}
    </div>
  );
}
