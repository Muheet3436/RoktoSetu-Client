"use client";

import { API, apiFetch } from "@/lib/api";
import { getJWTToken } from "@/lib/auth-client";

// Emit one SSE frame ({ event, data }) parsed from a single frame of text.
// Lines starting with ":" are comments/heartbeats and are ignored.
function emitFrame(frame, onEvent) {
  if (!frame) return;
  let event = "message";
  const dataLines = [];
  for (const rawLine of frame.split(/\r\n|\n|\r/)) {
    if (!rawLine || rawLine.startsWith(":")) continue;
    const colon = rawLine.indexOf(":");
    const field = colon === -1 ? rawLine : rawLine.slice(0, colon);
    let value = colon === -1 ? "" : rawLine.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") event = value || "message";
    else if (field === "data") dataLines.push(value);
  }
  if (!dataLines.length) return;
  const raw = dataLines.join("\n");
  let data = raw;
  try {
    data = JSON.parse(raw);
  } catch {
    // Plain text data stays as a string.
  }
  onEvent(event, data);
}

// Incremental Server-Sent Events parser. Frames may be split across arbitrary
// network chunks, so partial frames are buffered until a blank line arrives.
export function createSseParser(onEvent) {
  let buffer = "";
  const separator = /\r\n\r\n|\n\n|\r\r/;

  const drain = (flush) => {
    let match;
    while ((match = separator.exec(buffer))) {
      const frame = buffer.slice(0, match.index);
      buffer = buffer.slice(match.index + match[0].length);
      emitFrame(frame, onEvent);
    }
    if (flush && buffer.trim()) {
      emitFrame(buffer, onEvent);
      buffer = "";
    }
  };

  return {
    push(chunk) {
      buffer += chunk;
      drain(false);
    },
    flush() {
      drain(true);
    },
  };
}

export function isStreamingUnsupported(error) {
  return (
    Boolean(error?.streamingUnsupported) ||
    [404, 405, 415, 501, 502].includes(Number(error?.status))
  );
}

// POST /api/chat/stream with JWT and read the SSE response with fetch +
// ReadableStream (EventSource cannot send POST bodies or Authorization).
// Resolves once the terminal `done` event is received; throws on abort,
// HTTP errors, an `error` event, or a stream that ends prematurely.
export async function streamChat({ messages, signal, onMeta, onChunk, onFallback, onDone }) {
  const token = await getJWTToken();
  const res = await fetch(`${API}/api/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ messages }),
    signal,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Chatbot request failed (${res.status}).`;
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      // Non-JSON error body; keep the generic message.
    }
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/event-stream")) {
    const error = new Error("Streaming is not supported by the server response.");
    error.streamingUnsupported = true;
    throw error;
  }
  if (!res.body) {
    const error = new Error("Streaming is not supported in this browser.");
    error.streamingUnsupported = true;
    throw error;
  }

  let doneReceived = false;
  let streamError = null;

  const parser = createSseParser((event, data) => {
    switch (event) {
      case "meta":
        onMeta?.(data);
        break;
      case "chunk":
        if (typeof data?.text === "string" && data.text) onChunk?.(data.text);
        break;
      case "fallback":
        onFallback?.(data);
        break;
      case "done":
        doneReceived = true;
        onDone?.(data);
        break;
      case "error":
        streamError = new Error(
          data?.message || "The response was interrupted. Please try again.",
        );
        break;
      default:
        break;
    }
  });

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  try {
    while (!streamError) {
      const { value, done } = await reader.read();
      if (done) break;
      parser.push(decoder.decode(value, { stream: true }));
    }
    parser.push(decoder.decode());
    parser.flush();
  } finally {
    if (streamError) {
      try {
        await reader.cancel();
      } catch {
        // Stream already closed.
      }
    }
    try {
      reader.releaseLock();
    } catch {
      // Reader already released.
    }
  }

  if (streamError) throw streamError;
  if (!doneReceived) {
    throw new Error("The AI response ended unexpectedly. Please try again.");
  }
}

// Nonstreaming endpoint used automatically when a host/proxy cannot stream SSE.
export async function askChat(messages, { signal } = {}) {
  return apiFetch("/api/chat", {
    auth: true,
    method: "POST",
    body: { messages },
    signal,
  });
}
