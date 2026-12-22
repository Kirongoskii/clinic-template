"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Send, X, Sparkles } from "lucide-react";
import { CONCIERGE_EVENT, requestBooking, type DepartmentId } from "@/lib/clinic-data";

interface Msg {
  role: "user" | "assistant";
  text: string;
  department?: DepartmentId;
  specialist?: string;
  action?: "book" | "estimator" | "treatments" | "call";
  urgent?: boolean;
}

const QUICK = [
  "I have a toothache, can I be seen today?",
  "How much are clear aligners?",
  "Does SHA / SHIF cover a dental check-up?",
  "Book an executive health screen",
];

const WELCOME: Msg = {
  role: "assistant",
  text: "Karibu to Lavington Dental & Medical. I can help you find the right specialist, explain KSh fees and SHA/SHIF or insurance cover, and pre-fill an appointment for you.",
};

export default function AiConcierge() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      setOpen(true);
      if (detail?.prompt) void send(detail.prompt);
    };
    window.addEventListener(CONCIERGE_EVENT, handler);
    return () => window.removeEventListener(CONCIERGE_EVENT, handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    setInput("");
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: "user", text: message }]);
    setLoading(true);
    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const json = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: json.reply || "Our front desk will be glad to help on +254 113 196 070.",
          department: json.department,
          specialist: json.specialist,
          action: json.suggestedAction,
          urgent: json.urgent,
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "I couldn't reach the concierge just now. Please call or WhatsApp +254 113 196 070." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:justify-end sm:p-6" role="dialog" aria-modal="true" aria-label="AI Patient Concierge">
      <button type="button" aria-label="Close concierge" className="absolute inset-0 bg-[#132622]/45 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div className="animate-drawer relative flex h-[86vh] w-full flex-col overflow-hidden border border-[#132622]/15 bg-[#FAFBF9] shadow-[0_30px_80px_-20px_rgba(19,38,34,0.45)] sm:h-[min(640px,88vh)] sm:w-[420px]">
        <div className="flex items-center justify-between border-b border-[#FAFBF9]/15 bg-[#132622] px-5 py-4 text-[#FAFBF9]">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A46D]/60 text-[#C5A46D]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="font-editorial text-xl leading-none">Patient Concierge</p>
              <p className="mt-1 font-tabular text-[10px] uppercase tracking-[0.18em] text-[#FAFBF9]/60">AI triage & booking · Lavington</p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 text-[#FAFBF9]/70 transition hover:bg-[#FAFBF9]/10 hover:text-[#FAFBF9]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] px-4 py-3 text-[13.5px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#4A6B5D] text-[#FAFBF9]"
                    : m.urgent
                      ? "border-l-2 border-[#C5A46D] bg-[#F1F3EF] text-[#132622]"
                      : "border border-[#132622]/10 bg-white text-[#132622]"
                }`}
              >
                <p>{m.text}</p>
                {m.role === "assistant" && (m.action === "book" || m.department) && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      requestBooking({ department: m.department, specialist: m.specialist });
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 border-b border-[#C5A46D] pb-0.5 font-tabular text-[11px] uppercase tracking-[0.16em] text-[#132622]"
                  >
                    Pre-fill appointment {m.specialist ? `with ${m.specialist}` : ""} <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
                {m.role === "assistant" && m.action === "estimator" && (
                  <a
                    href="#estimator"
                    onClick={() => setOpen(false)}
                    className="mt-3 inline-flex items-center gap-1.5 border-b border-[#C5A46D] pb-0.5 font-tabular text-[11px] uppercase tracking-[0.16em] text-[#132622]"
                  >
                    Open insurance estimator <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                {m.role === "assistant" && m.action === "call" && (
                  <a href="tel:+254113196070" className="mt-3 inline-flex items-center gap-1.5 border-b border-[#C5A46D] pb-0.5 font-tabular text-[11px] uppercase tracking-[0.16em]">
                    Call +254 113 196 070 <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="border border-[#132622]/10 bg-white px-4 py-3 font-tabular text-[11px] uppercase tracking-[0.16em] text-[#55635d]">Consulting the studio…</div>
            </div>
          )}
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void send(q)}
                  className="border border-[#132622]/15 bg-white px-3 py-1.5 text-left text-[12px] text-[#132622] transition hover:border-[#C5A46D]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-center gap-2 border-t border-[#132622]/10 bg-white px-4 py-3"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about treatments, fees, insurance…"
            className="min-w-0 flex-1 bg-transparent px-1 py-2 text-[14px] text-[#132622] outline-none placeholder:text-[#55635d]/70"
          />
          <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="flex h-10 w-10 items-center justify-center bg-[#132622] text-[#FAFBF9] transition hover:bg-[#4A6B5D] disabled:opacity-40">
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="border-t border-[#132622]/10 bg-[#F1F3EF] px-4 py-2 text-[10.5px] leading-snug text-[#55635d]">
          Guidance only, not a diagnosis. Emergencies: call 999 / 112.
        </p>
      </div>
    </div>
  );
}
