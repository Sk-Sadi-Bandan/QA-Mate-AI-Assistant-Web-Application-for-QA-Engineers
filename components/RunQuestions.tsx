"use client";

import { useState } from "react";
import { askConfirm } from "@/components/ConfirmDialog";
import { postJson } from "@/lib/client";
import { MAX_QUESTIONS, type Run } from "@/lib/run";

/** Run niye AI ke proshno; summary te hat dey na */
export default function RunQuestions({ run, update }: { run: Run; update: (change: (current: Run) => Run) => void }) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const history = run.qa ?? [];

  async function ask(event?: React.FormEvent) {
    event?.preventDefault();
    const text = question.trim();
    if (pending) return;
    if (text.length < 3) {
      setError("Write a question first.");
      return;
    }
    setError("");
    setNotice("");
    setQuestion("");
    setPending(text);
    try {
      const data = await postJson("/api/run/ask", { run, question: text });
      const entry = { id: crypto.randomUUID(), question: text, answer: data.answer as string };
      update((current) => ({ ...current, qa: [entry, ...(current.qa ?? [])].slice(0, MAX_QUESTIONS) }));
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
      setQuestion(text); // bhul hole lekha jate na haray
    } finally {
      setPending("");
    }
  }

  const addToSummary = (answer: string) =>
    update((current) => ({ ...current, summary: [current.summary, answer].filter(Boolean).join("\n\n").slice(0, 10000), summaryAuto: false }));

  async function remove(id: string) {
    if (!(await askConfirm("Delete this question and answer?", { action: "Delete", danger: true }))) return;
    update((current) => ({ ...current, qa: (current.qa ?? []).filter((item) => item.id !== id) }));
  }

  return (
    <div className="space-y-3 border-t border-slate-200 pt-5 print:hidden">
      <h3 className="font-semibold">Ask AI about this run</h3>
      <form onSubmit={ask} className="flex flex-wrap items-start gap-2">
        <textarea
          aria-label="Question"
          rows={2}
          maxLength={1000}
          className="field field-sizing-content min-w-0 flex-1 basis-60"
          placeholder="Ask a question or share a concern, for example: What is the risk level of the failed tests?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              ask();
            }
          }}
        />
        <button className="button-primary" disabled={!!pending}>{pending ? "Asking..." : "Ask"}</button>
      </form>
      <p className="text-xs text-slate-400">
        Press Enter to ask, Shift+Enter for a new line. Your question, test titles and notes are sent to Gemini.
      </p>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

      {pending && (
        <div className="space-y-1 rounded-lg border border-slate-200 p-3 text-sm">
          <p className="whitespace-pre-wrap break-words font-medium">Q: {pending}</p>
          <p role="status" className="animate-pulse text-slate-500">QA Mate is thinking...</p>
        </div>
      )}

      {history.length > 0 && (
        <ul className="space-y-3">
          {history.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-lg border border-slate-200 text-sm">
              <p className="whitespace-pre-wrap break-words bg-indigo-50 p-3 font-medium text-indigo-900">Q: {item.question}</p>
              <div className="space-y-2 p-3">
                <p className="whitespace-pre-wrap break-words">{item.answer}</p>
                <div className="flex gap-4 text-xs">
                  <button className="font-medium text-indigo-700 hover:underline" onClick={() => addToSummary(item.answer)}>Add to summary</button>
                  <button className="font-medium text-red-600 hover:underline" onClick={() => remove(item.id)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
