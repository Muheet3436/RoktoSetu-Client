"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Loader2, Bot } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const SUGGESTIONS = ["Am I eligible to donate blood?", "How should I prepare before donation?", "What happens during donation?", "What aftercare do I need?"];

export default function Chatbot() {
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Hello! I'm the RoktoSetu assistant. Ask me about donor eligibility, preparation, the donation process, or aftercare." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open, loading]);

  async function send(text) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    if (!session?.user) { toast.error("Please login to use the RoktoSetu assistant."); return; }
    const next = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setLoading(true);
    try {
      const data = await apiFetch("/api/chat", { auth: true, method: "POST", body: { messages: next.slice(-20) } });
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", content: e.message || "Sorry, the assistant is unavailable right now." }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label="Open RoktoSetu assistant" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#8D263D] text-white shadow-xl hover:bg-[#172B45] transition">
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
      {open && (
        <div className="fixed bottom-24 right-3 left-3 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-3xl border border-[#DCE3EA] bg-white shadow-2xl sm:left-auto sm:right-5 sm:w-96" role="dialog" aria-label="RoktoSetu assistant">
          <div className="flex items-center gap-3 bg-[#172B45] px-5 py-4 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#8D263D]"><Bot size={18} /></span>
            <div>
              <p className="text-sm font-extrabold">RoktoSetu Assistant</p>
              <p className="text-xs text-[#DCE4EF]">Blood donation guidance</p>
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F8FA] px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "rounded-br-md bg-[#8D263D] text-white" : "rounded-bl-md border border-[#DCE3EA] bg-white text-[#202938]"}`}>{m.content}</p>
              </div>
            ))}
            {loading && <div className="flex items-center gap-2 text-sm text-[#46536A]"><Loader2 className="animate-spin" size={16} /> Thinking…</div>}
            <div ref={bottomRef} />
          </div>
          <div className="border-t border-[#DCE3EA] px-3 pt-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} disabled={loading} className="rounded-full border border-[#DCE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#172B45] hover:border-[#8D263D] disabled:opacity-50">{s}</button>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 pb-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about blood donation…" className="min-w-0 flex-1 rounded-full border border-[#DCE3EA] px-4 py-2.5 text-sm outline-none focus:border-[#8D263D]" aria-label="Chat message" />
              <button type="submit" disabled={loading || !input.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8D263D] text-white disabled:opacity-40" aria-label="Send message"><Send size={17} /></button>
            </form>
            <p className="px-1 pb-3 text-[0.68rem] leading-snug text-[#46536A]">Provides general information only. Always consult qualified healthcare professionals for personal medical advice.</p>
          </div>
        </div>
      )}
    </>
  );
}
