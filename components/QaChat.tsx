"use client";

import { useEffect, useRef, useState } from "react";
import { askConfirm } from "@/components/ConfirmDialog";
import Icon from "@/components/Icon";
import ModuleHeader from "@/components/ModuleHeader";
import { CHAT_KEY, CONTEXT_MESSAGES, MAX_QUESTION, MAX_SAVED, type ChatMessage } from "@/lib/chat";
import { postJson, useStored } from "@/lib/client";

const SUGGESTIONS = [
  "What is the difference between smoke and sanity testing?",
  "How do I write a good bug report?",
  "What should I test on a login page?",
  "Explain severity and priority with examples.",
];

export default function QaChat() {
  const [stored, setMessages] = useStored<ChatMessage[]>(CHAT_KEY);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  const messages = stored ?? [];

  // notun message ashle list er niche jay; input box nijer jaygay thake
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages.length, pending, error, notice]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    setError("");
    setNotice("");
    setInput("");
    setPending(question);
    const user: ChatMessage = { role: "user", text: question };
    try {
      const context = [...messages, user].slice(-CONTEXT_MESSAGES);
      const data = await postJson("/api/chat", { messages: context });
      setMessages((current) => [...(current ?? []), user, { role: "model" as const, text: data.answer as string }].slice(-MAX_SAVED));
      if (data.fallbackModel) setNotice(`The main model was busy, so ${data.fallbackModel} was used.`);
    } catch (e) {
      setError((e as Error).message);
      setInput(question); // bhul hole lekha jate na haray
    } finally {
      setPending("");
    }
  }

  async function copy(text: string, index: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(-1), 2000);
    } catch {
      setError("Could not copy.");
    }
  }

  async function clear() {
    if (await askConfirm("Delete this chat?", { action: "Delete", danger: true })) setMessages(null);
  }

  return (
    // chat page puro screen er height ney, sudhu message list scroll kore
    <div className="flex h-[80dvh] min-h-96 flex-col gap-6 md:-mb-4 md:h-[calc(100dvh-3rem-var(--guest-bar,0px))]">
      <ModuleHeader id="chat" description="Ask questions about testing and get help with your QA work." />

      <section className="flex min-h-0 flex-1 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 md:p-6">
        {messages.length > 0 && (
          <div className="flex justify-end">
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              disabled={!!pending}
              onClick={clear}
            >
              <Icon name="trash" />
              Clear chat
            </button>
          </div>
        )}

        <div ref={list} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 && !pending && (
            <div className="space-y-3 text-sm">
              <p className="text-slate-500">Start with a question, or pick one:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button key={suggestion} className="rounded-full border border-slate-300 px-3 py-1.5 text-left hover:bg-slate-100" onClick={() => send(suggestion)}>
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          <ul className="space-y-3 text-sm" aria-live="polite">
            {[...messages, ...(pending ? [{ role: "user" as const, text: pending }] : [])].map((message, index) => (
              <li key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 ${message.role === "user" ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  {message.role === "model" && (
                    <button className="mt-1 text-xs font-medium text-indigo-700 hover:underline" onClick={() => copy(message.text, index)}>
                      {copied === index ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {pending && <p role="status" className="animate-pulse text-sm text-slate-500">QA Mate is thinking...</p>}
        </div>

        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="text-sm text-amber-700">{notice}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex flex-wrap items-start gap-2"
        >
          <textarea
            aria-label="Message"
            rows={2}
            maxLength={MAX_QUESTION}
            className="field field-sizing-content min-w-0 flex-1 basis-60"
            placeholder="Ask a QA question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
          />
          <button className="button-primary" disabled={!!pending || !input.trim()}>Send</button>
        </form>
        <p className="text-xs text-slate-400">
          Press Enter to send, Shift+Enter for a new line. AI can make mistakes. Do not share confidential data.
        </p>
      </section>
    </div>
  );
}
