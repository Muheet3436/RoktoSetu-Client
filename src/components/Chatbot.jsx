"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  HeartPulse,
  Info,
  MessageCircle,
  MessageSquarePlus,
  Minus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Stethoscope,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import ChatMarkdown from "@/components/ChatMarkdown";
import { askChat, isStreamingUnsupported, streamChat } from "@/lib/chat-stream";

const SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare before donating blood?",
  "What happens during blood donation?",
  "What should I do after donating blood?",
  "How often can someone donate blood?",
  "What are the common blood groups?",
];

const MAX_INPUT_CHARS = 2000;
const MAX_HISTORY_MESSAGES = 20;
const MAX_TEXTAREA_HEIGHT = 132;

const HEADER_BUTTON =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#DCE4EF] transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

let messageSeq = 0;
const newMessageId = () => `msg-${Date.now().toString(36)}-${(messageSeq += 1)}`;

// Recent, completed, non-error turns sent back to the API for context. The
// local welcome screen is not part of `messages`, so it is never sent.
function toHistory(messages) {
  return messages
    .filter(
      (message) =>
        !message.error &&
        !message.streaming &&
        typeof message.content === "string" &&
        message.content.trim(),
    )
    .map(({ role, content }) => ({ role, content: content.trim() }))
    .slice(-MAX_HISTORY_MESSAGES);
}

function friendlyError(error) {
  const status = Number(error?.status || 0);
  if (status === 429) {
    return error.message || "The assistant is busy right now. Please wait a moment and try again.";
  }
  if ([400, 401, 403, 413].includes(status)) {
    return error?.message || "Your request could not be sent. Please try again.";
  }
  if (
    error?.name === "TypeError" ||
    /failed to fetch|networkerror|load failed|network request failed/i.test(error?.message || "")
  ) {
    return "Could not reach the AI assistant. Please check your connection and try again.";
  }
  return error?.message || "Something went wrong while contacting the assistant. Please try again.";
}

function autoResize(element) {
  if (!element) return;
  element.style.height = "auto";
  const fullHeight = element.scrollHeight || 44;
  element.style.height = `${Math.min(fullHeight, MAX_TEXTAREA_HEIGHT)}px`;
  element.style.overflowY = fullHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
}

function TypingDots() {
  return (
    <span
      className="flex items-center gap-2 py-0.5 text-[#475569]"
      role="status"
      aria-label="RoktoSetu AI is thinking"
    >
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8D263D] [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8D263D]/70 [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8D263D]/45" />
      </span>
      <span className="text-xs font-medium">Thinking…</span>
    </span>
  );
}

function WelcomePanel({ onAsk, disabled, signedIn }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#DCE3EA] bg-white px-4 py-4 shadow-[0_1px_3px_rgba(23,43,69,0.06)]">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8D263D]/10 text-[#8D263D]"
            aria-hidden="true"
          >
            <HeartPulse size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#172B45]">Hello, I&apos;m RoktoSetu AI</p>
            <p className="text-xs font-medium text-[#475569]">Blood Donation Assistant</p>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-[#475569]">
          Ask me about donor eligibility, preparing for donation, what happens during donation,
          aftercare and more — in English or বাংলা.
        </p>
        {!signedIn ? (
          <p className="mt-2 rounded-lg bg-[#F7F8FA] px-2.5 py-2 text-[11px] font-semibold leading-snug text-[#8D263D]">
            Please sign in to chat with RoktoSetu AI.
          </p>
        ) : null}
        <p className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-[#DCE3EA] bg-[#F7F8FA] px-2.5 py-2 text-[11px] leading-snug text-[#475569]">
          <AlertTriangle size={13} className="mt-px shrink-0 text-[#8D263D]" aria-hidden="true" />
          For a medical emergency, contact local emergency services or the nearest hospital
          immediately.
        </p>
      </div>

      <div className="rounded-2xl border border-[#DCE3EA] bg-white p-3 shadow-[0_1px_3px_rgba(23,43,69,0.06)]">
        <p className="mb-2 flex items-center gap-1.5 px-0.5 text-[11px] font-bold uppercase tracking-wide text-[#475569]">
          <Sparkles size={12} className="text-[#8D263D]" aria-hidden="true" />
          Suggested questions
        </p>
        <div className="flex flex-col gap-1.5">
          {SUGGESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => onAsk(question)}
              disabled={disabled}
              className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#DCE3EA] bg-[#F7F8FA] px-3 py-2.5 text-left text-[13px] font-semibold leading-snug text-[#172B45] transition hover:border-[#8D263D] hover:bg-white hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D263D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{question}</span>
              <Send
                size={13}
                className="shrink-0 text-[#8D263D] transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Chatbot() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id || null;

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | thinking | streaming
  const [copiedId, setCopiedId] = useState(null);

  const panelVisible = open && !minimized;

  const abortRef = useRef(null);
  const runIdRef = useRef(0);
  const runSeqRef = useRef(0);
  const stickRef = useRef(true);
  const copyTimerRef = useRef(null);
  const scrollRef = useRef(null);
  const panelRef = useRef(null);
  const textareaRef = useRef(null);
  const launcherRef = useRef(null);
  const previousUserIdRef = useRef(userId);

  // Reset the conversation when the signed-in user changes (isolation between
  // accounts in the same browser tab).
  useEffect(() => {
    if (previousUserIdRef.current === userId) return;
    previousUserIdRef.current = userId;
    abortRef.current?.abort();
    abortRef.current = null;
    runIdRef.current = 0;
    setMessages([]);
    setInput("");
    setStreaming(false);
    setPhase("idle");
  }, [userId]);

  // External open requests (e.g. the dashboard Support Card "Chat with
  // RoktoSetu AI" button dispatches "rokto:open-chat"). Reuses this single
  // chatbot instance: opens/restores the panel, and if it is already open,
  // brings it into focus instead of opening another instance.
  useEffect(() => {
    const onOpenChat = () => {
      setMinimized(false);
      setOpen(true);
      requestAnimationFrame(() => {
        if (typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches) {
          textareaRef.current?.focus({ preventScroll: true });
        } else {
          panelRef.current?.focus({ preventScroll: true });
        }
      });
    };
    window.addEventListener("rokto:open-chat", onOpenChat);
    return () => window.removeEventListener("rokto:open-chat", onOpenChat);
  }, []);

  // Abort any in-flight request and clear timers on unmount.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    [],
  );

  // Keep the textarea auto-expanded to fit its content (max ~5 lines).
  useEffect(() => {
    autoResize(textareaRef.current);
  }, [input, panelVisible]);

  // Mobile full-screen chat: lock background scroll while open.
  useEffect(() => {
    if (!panelVisible) return undefined;
    const previousOverflow = document.body.style.overflow;
    const media = window.matchMedia("(max-width: 639px)");
    const applyOverflow = () => {
      document.body.style.overflow = media.matches ? "hidden" : previousOverflow;
    };
    applyOverflow();
    media.addEventListener?.("change", applyOverflow);
    return () => {
      media.removeEventListener?.("change", applyOverflow);
      document.body.style.overflow = previousOverflow;
    };
  }, [panelVisible]);

  // On open/restore, jump to the latest message and focus the input on desktop.
  useEffect(() => {
    if (!panelVisible) return;
    stickRef.current = true;
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches) {
      textareaRef.current?.focus({ preventScroll: true });
    }
  }, [panelVisible]);

  // Auto-scroll while new messages/chunks arrive, unless the user scrolled up.
  useEffect(() => {
    if (!panelVisible) return;
    const element = scrollRef.current;
    if (!element || !stickRef.current) return;
    element.scrollTop = element.scrollHeight;
  }, [messages, phase, panelVisible]);

  function handleScroll() {
    const element = scrollRef.current;
    if (!element) return;
    stickRef.current = element.scrollHeight - element.scrollTop - element.clientHeight < 72;
  }

  async function runChat(requestMessages) {
    if (runIdRef.current) return;

    const runId = (runSeqRef.current += 1);
    runIdRef.current = runId;
    const controller = new AbortController();
    abortRef.current = controller;
    const assistantId = newMessageId();
    const isCurrent = () => runIdRef.current === runId;

    const patchAssistant = (patch) => {
      if (!isCurrent()) return;
      setMessages((previous) =>
        previous.map((message) => {
          if (message.id !== assistantId) return message;
          return typeof patch === "function" ? { ...message, ...patch(message) } : { ...message, ...patch };
        }),
      );
    };

    stickRef.current = true;
    setStreaming(true);
    setPhase("thinking");
    setMessages((previous) => [
      ...previous,
      {
        id: assistantId,
        role: "assistant",
        content: "",
        streaming: true,
        phase: "thinking",
        source: null,
        notice: null,
        disclaimer: null,
        fallback: false,
      },
    ]);

    let receivedChunk = false;

    try {
      let streamUnsupported = false;
      try {
        await streamChat({
          messages: requestMessages,
          signal: controller.signal,
          onChunk: (text) => {
            if (!isCurrent()) return;
            if (!receivedChunk) {
              receivedChunk = true;
              setPhase("streaming");
            }
            patchAssistant((message) => ({
              content: message.content + text,
              phase: "streaming",
              streaming: true,
            }));
          },
          onFallback: (data) => {
            if (!isCurrent()) return;
            receivedChunk = true;
            patchAssistant({
              content: typeof data?.reply === "string" ? data.reply : "",
              source: data?.source || "curated-faq",
              notice: data?.notice || null,
              disclaimer: data?.disclaimer || null,
              fallback: true,
              streaming: false,
              phase: "done",
            });
          },
          onDone: (data) => {
            if (!isCurrent()) return;
            patchAssistant((message) => {
              const fallback = Boolean(data?.fallback || message.fallback);
              const isEmpty = !String(message.content || "").trim();
              return {
                source: data?.source || message.source || "ai",
                notice: data?.notice ?? message.notice ?? null,
                disclaimer: data?.disclaimer || message.disclaimer || null,
                fallback,
                streaming: false,
                phase: "done",
                ...(isEmpty && !fallback
                  ? {
                      error: true,
                      errorMessage: "The assistant returned an empty response. Please try again.",
                    }
                  : {}),
              };
            });
          },
        });
      } catch (error) {
        if (isStreamingUnsupported(error) && !controller.signal.aborted && !receivedChunk) {
          streamUnsupported = true;
        } else {
          throw error;
        }
      }

      // Reliable nonstreaming fallback when the host/proxy cannot stream SSE.
      if (streamUnsupported) {
        if (!isCurrent()) return;
        const data = await askChat(requestMessages, { signal: controller.signal });
        if (!isCurrent()) return;
        const reply = typeof data?.reply === "string" ? data.reply : "";
        patchAssistant({
          content: reply,
          source: data?.source || "ai",
          notice: data?.notice || null,
          disclaimer: data?.disclaimer || null,
          fallback: Boolean(data?.fallback),
          streaming: false,
          phase: "done",
          ...(reply
            ? {}
            : {
                error: true,
                errorMessage: "The assistant returned an empty response. Please try again.",
              }),
        });
      }
    } catch (error) {
      if (!isCurrent()) return;
      if (controller.signal.aborted) {
        patchAssistant({ streaming: false, phase: "done", stopped: true });
      } else {
        patchAssistant({
          streaming: false,
          phase: "done",
          error: true,
          stopped: false,
          errorMessage: friendlyError(error),
        });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (runIdRef.current === runId) {
        runIdRef.current = 0;
        setStreaming(false);
        setPhase("idle");
      }
    }
  }

  function send(text) {
    const content = (typeof text === "string" ? text : input).trim();
    if (!content || runIdRef.current) return;
    if (content.length > MAX_INPUT_CHARS) {
      toast.error(`Please keep each message under ${MAX_INPUT_CHARS} characters.`);
      return;
    }
    if (isPending) {
      toast.message("Checking your session… please try again in a moment.");
      return;
    }
    if (!session?.user) {
      toast.error("Please login to use the RoktoSetu AI assistant.");
      return;
    }

    const requestMessages = [...toHistory(messages), { role: "user", content }].slice(
      -MAX_HISTORY_MESSAGES,
    );
    stickRef.current = true;
    setMessages((previous) => [...previous, { id: newMessageId(), role: "user", content }]);
    setInput("");
    textareaRef.current?.focus({ preventScroll: true });
    void runChat(requestMessages);
  }

  function retryMessage(assistantId) {
    if (runIdRef.current) return;
    if (isPending) return;
    if (!session?.user) {
      toast.error("Please login to use the RoktoSetu AI assistant.");
      return;
    }
    const index = messages.findIndex((message) => message.id === assistantId);
    if (index < 1 || index !== messages.length - 1) return;
    const userMessage = messages[index - 1];
    if (userMessage?.role !== "user") return;

    const prior = messages.slice(0, index - 1);
    const requestMessages = [...toHistory(prior), { role: "user", content: userMessage.content }].slice(
      -MAX_HISTORY_MESSAGES,
    );
    stickRef.current = true;
    setMessages([...prior, userMessage]);
    textareaRef.current?.focus({ preventScroll: true });
    void runChat(requestMessages);
  }

  function stopGenerating() {
    if (!runIdRef.current) return;
    abortRef.current?.abort();
  }

  function resetConversation() {
    abortRef.current?.abort();
    abortRef.current = null;
    runIdRef.current = 0;
    setMessages([]);
    setInput("");
    setStreaming(false);
    setPhase("idle");
    setCopiedId(null);
    stickRef.current = true;
  }

  function newConversation() {
    resetConversation();
    requestAnimationFrame(() => {
      if (window.matchMedia("(min-width: 640px)").matches) {
        textareaRef.current?.focus({ preventScroll: true });
      }
    });
  }

  function openPanel() {
    stickRef.current = true;
    setMinimized(false);
    setOpen(true);
  }

  function minimizeAssistant() {
    setMinimized(true);
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }

  function closeAssistant() {
    resetConversation();
    setMinimized(false);
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    send();
  }

  function handleInputKeyDown(event) {
    const composing = event.nativeEvent?.isComposing;
    if (event.key === "Enter" && !event.shiftKey && !composing) {
      event.preventDefault();
      send();
      return;
    }
    if (event.key === "Escape" && runIdRef.current) {
      event.preventDefault();
      stopGenerating();
    }
  }

  function handlePanelKeyDown(event) {
    if (event.key === "Escape" && !event.nativeEvent?.isComposing && runIdRef.current) {
      event.preventDefault();
      stopGenerating();
    }
  }

  async function copyMessage(message) {
    const text = message.content || "";
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(helper);
        if (!copied) throw new Error("Copy command failed.");
      }
      setCopiedId(message.id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((current) => (current === message.id ? null : current));
      }, 1600);
    } catch {
      toast.error("Could not copy the response. Please select the text manually.");
    }
  }

  const liveStatus =
    phase === "thinking"
      ? "RoktoSetu AI is thinking."
      : phase === "streaming"
        ? "RoktoSetu AI is responding."
        : "";

  return (
    <>
      {!panelVisible ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={openPanel}
          aria-label="Open RoktoSetu AI assistant"
          title="RoktoSetu AI — Blood Donation Assistant"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-[60] flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-[#8D263D] px-0 text-white shadow-[0_12px_30px_-6px_rgba(141,38,61,0.55)] ring-4 ring-white/70 transition hover:scale-[1.03] hover:bg-[#172B45] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D263D] sm:w-auto sm:px-5"
        >
          <span className="relative flex items-center justify-center" aria-hidden="true">
            <MessageCircle size={24} />
            {streaming ? (
              <span className="absolute -right-2 -top-2 h-3 w-3 animate-pulse rounded-full border-2 border-white bg-[#F2B84B]" />
            ) : null}
          </span>
          <span className="hidden text-sm font-bold tracking-tight sm:inline">
            {streaming ? "Responding…" : "RoktoSetu AI"}
          </span>
        </button>
      ) : null}

      {panelVisible ? (
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-label="RoktoSetu AI blood donation assistant"
          onKeyDown={handlePanelKeyDown}
          className="fixed inset-0 z-[70] flex h-dvh w-full flex-col overflow-hidden bg-[#F7F8FA] outline-none sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(720px,calc(100dvh-3rem))] sm:w-[400px] sm:rounded-3xl sm:border sm:border-[#DCE3EA] sm:shadow-[0_28px_70px_-18px_rgba(23,43,69,0.45)] lg:w-[420px]"
        >
          <header className="flex shrink-0 items-center gap-2.5 bg-[#172B45] px-3.5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white sm:rounded-t-3xl sm:pt-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8D263D] text-white shadow-inner ring-1 ring-white/20"
              aria-hidden="true"
            >
              <Stethoscope size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-extrabold leading-tight tracking-tight">
                RoktoSetu AI
              </p>
              <p className="truncate text-[11px] font-medium leading-tight text-[#C7D3E3]">
                Blood Donation Assistant
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={newConversation}
                aria-label="Start a new conversation"
                title="New conversation"
                className={HEADER_BUTTON}
              >
                <MessageSquarePlus size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={minimizeAssistant}
                aria-label="Minimize assistant"
                title="Minimize"
                className={HEADER_BUTTON}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close assistant and clear conversation"
                title="Close"
                className={HEADER_BUTTON}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-4"
            aria-label="Conversation"
          >
            {messages.length === 0 ? (
              <WelcomePanel onAsk={send} disabled={streaming} signedIn={Boolean(session?.user)} />
            ) : (
              messages.map((message, index) => {
                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end" data-chat-message="user">
                      <div className="max-w-[86%] rounded-2xl rounded-br-md bg-[#8D263D] px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-[0_1px_3px_rgba(141,38,61,0.3)]">
                        <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                const isLast = index === messages.length - 1;
                const showThinking = message.phase === "thinking" && !message.content;

                return (
                  <div
                    key={message.id}
                    className="flex items-start gap-2.5"
                    data-chat-message="assistant"
                    data-source={message.source || ""}
                    data-streaming={message.streaming ? "true" : "false"}
                  >
                    <span
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#172B45] text-white shadow-sm"
                      aria-hidden="true"
                    >
                      <Stethoscope size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="rounded-2xl rounded-tl-md border border-[#DCE3EA] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(23,43,69,0.06)]"
                        data-chat-content
                      >
                        {message.notice ? (
                          <div
                            role="status"
                            className="mb-2.5 flex items-start gap-2 rounded-xl border border-[#F1D39B] bg-[#FFF8E8] px-3 py-2 text-xs font-medium leading-snug text-[#6E4500]"
                          >
                            <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                            <span>{message.notice}</span>
                          </div>
                        ) : null}

                        {message.content ? <ChatMarkdown content={message.content} /> : null}

                        {showThinking ? <TypingDots /> : null}

                        {message.streaming && message.content ? (
                          <span
                            className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-[#8D263D] align-[-2px]"
                            aria-hidden="true"
                          />
                        ) : null}

                        {message.error && message.errorMessage ? (
                          <div
                            role="alert"
                            className={`flex items-start gap-2 rounded-xl border border-[#F3C6C0] bg-[#FEF3F2] px-3 py-2 text-xs font-medium leading-snug text-[#8F1D17] ${
                              message.content ? "mt-2.5" : ""
                            }`}
                          >
                            <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                            <span>{message.errorMessage}</span>
                          </div>
                        ) : null}

                        {message.stopped ? (
                          <p
                            className={`flex items-center gap-1.5 text-xs font-medium text-[#475569] ${
                              message.content || message.notice ? "mt-2.5" : ""
                            }`}
                          >
                            <Square size={10} className="fill-current" aria-hidden="true" />
                            Generation stopped.
                          </p>
                        ) : null}
                      </div>

                      {!message.streaming && !showThinking ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-1">
                          {message.source === "curated-faq" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3D6] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#7A4B00]">
                              <BookOpen size={10} aria-hidden="true" />
                              Curated FAQ
                            </span>
                          ) : message.source === "ai" && !message.error ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1E6B52]">
                              <Sparkles size={10} aria-hidden="true" />
                              AI response
                            </span>
                          ) : null}

                          <span className="flex-1" />

                          {message.content ? (
                            <button
                              type="button"
                              onClick={() => copyMessage(message)}
                              aria-label={copiedId === message.id ? "Response copied" : "Copy response"}
                              title="Copy response"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#475569] transition hover:bg-[#EEF1F5] hover:text-[#172B45] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8D263D]"
                            >
                              {copiedId === message.id ? (
                                <Check size={13} aria-hidden="true" />
                              ) : (
                                <Copy size={13} aria-hidden="true" />
                              )}
                              {copiedId === message.id ? "Copied" : "Copy"}
                            </button>
                          ) : null}

                          {isLast ? (
                            <button
                              type="button"
                              onClick={() => retryMessage(message.id)}
                              aria-label="Retry response"
                              title="Retry response"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#8D263D] transition hover:bg-[#F6E9EC] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#8D263D]"
                            >
                              <RotateCcw size={13} aria-hidden="true" />
                              Retry
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {liveStatus}
          </p>

          <div className="shrink-0 border-t border-[#DCE3EA] bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:rounded-b-3xl sm:px-3.5">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <label htmlFor="rokto-chat-input" className="sr-only">
                Message RoktoSetu AI
              </label>
              <textarea
                id="rokto-chat-input"
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                maxLength={MAX_INPUT_CHARS}
                placeholder={streaming ? "Type your next question…" : "Ask about blood donation…"}
                autoComplete="off"
                enterKeyHint="send"
                className="max-h-[8.25rem] min-h-11 w-full min-w-0 flex-1 resize-none rounded-2xl border border-[#DCE3EA] bg-[#F7F8FA] px-3.5 py-2.5 text-sm leading-relaxed text-[#202938] outline-none transition placeholder:text-[#5B6779] focus:border-[#8D263D] focus:bg-white focus:ring-2 focus:ring-[#8D263D]/15"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={stopGenerating}
                  aria-label="Stop generating"
                  title="Stop generating (Esc)"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#172B45] text-white shadow-sm transition hover:bg-[#0F1F33] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B45]"
                >
                  <Square size={15} className="fill-current" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  title="Send message (Enter)"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#8D263D] text-white shadow-sm transition hover:bg-[#7A1F33] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#E9D8DC] disabled:text-[#8D263D]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D263D]"
                >
                  <Send size={17} aria-hidden="true" />
                </button>
              )}
            </form>

            {streaming || input.length > 1800 ? (
              <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] font-medium text-[#475569]">
                <span>{streaming ? "Generating response… use Stop or Esc to cancel." : ""}</span>
                {input.length > 1800 ? (
                  <span className="ml-auto tabular-nums">
                    {input.length}/{MAX_INPUT_CHARS}
                  </span>
                ) : null}
              </div>
            ) : null}

            <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-[#475569]">
              <ShieldCheck size={13} className="mt-px shrink-0 text-[#172B45]" aria-hidden="true" />
              <span>
                General information only — not a diagnosis or medical advice. Consult a qualified
                healthcare professional for personal decisions; in an emergency, seek immediate
                medical care.
              </span>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
