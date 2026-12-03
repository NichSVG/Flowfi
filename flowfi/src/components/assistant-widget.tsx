"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Send,
  Plus,
  AlertCircle,
  Bot,
  User,
  Loader2,
  X,
} from "lucide-react";

interface ChatEntry {
  id: string;
  role: string;
  content: string;
  createdAt: string;
}

const SUGGESTIONS = [
  "Where did my money go last month?",
  "Am I on track for my goals?",
  "What subscriptions could I cut?",
  "What is my net worth?",
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const loadingRef = useRef(false);

  const loadConversation = useCallback(async () => {
    if (loaded || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/assistant");
      if (!res.ok) {
        setError("Could not load the assistant.");
        return;
      }
      const data = await res.json();
      setAiEnabled(data.aiEnabled !== false);
      setConfigured(data.configured !== false);
      setConversationId(data.conversationId || null);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setLoaded(true);
    } catch {
      setError("Could not load the assistant.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [loaded]);

  const openPanel = useCallback(() => {
    setOpen(true);
    if (!loaded) loadConversation();
    window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [loaded, loadConversation]);

  const closePanel = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, open]);

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || sending || !aiEnabled) return;

    setError(null);
    setSending(true);
    setInput("");

    const optimistic: ChatEntry = {
      id: `local-${Date.now()}`,
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, optimistic]);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "The assistant could not answer.");
        return;
      }

      setConversationId(data.conversationId || conversationId);
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (data.fallback) setConfigured(false);
    } catch {
      setError("The assistant could not answer. Please try again.");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function startNewChat() {
    setMessages([]);
    setConversationId(null);
    setError(null);
    setLoaded(true);
    inputRef.current?.focus();
  }

  if (!open) {
    return (
      <button
        onClick={openPanel}
        aria-label="Open money assistant"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-105 active:scale-95"
      >
        <Sparkles className="h-5 w-5" />
        <span className="hidden sm:inline">Ask AI</span>
      </button>
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 sm:hidden"
        onClick={closePanel}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Money assistant"
        className="fixed inset-x-0 bottom-0 z-50 flex h-[85vh] flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:max-h-[calc(100vh-2.5rem)] sm:w-[400px] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Money Assistant</p>
              <p className="text-[11px] text-muted-foreground">
                Answers grounded in your FlowFi data
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={startNewChat}
              aria-label="Start new chat"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              onClick={closePanel}
              aria-label="Close assistant"
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {!aiEnabled && (
            <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/5 p-3 text-xs">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <p>
                The assistant is disabled in your preferences. Enable it from your
                Profile to ask questions.
              </p>
            </div>
          )}

          {!configured && (
            <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                No AI provider is configured, so you will receive a deterministic
                summary of your data.
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading assistant...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-6 text-center">
              <div className="rounded-full bg-primary/10 p-4">
                <Bot className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Ask anything about your money</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try one of these to get started.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={!aiEnabled || sending}
                    className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((entry) => (
              <div
                key={entry.id}
                className={`flex gap-2 ${
                  entry.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {entry.role !== "user" && (
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-3.5 w-3.5 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    entry.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {entry.content}
                </div>
                {entry.role === "user" && (
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                <Bot className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border p-3">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder={
                aiEnabled
                  ? "Ask about your spending, goals, or net worth..."
                  : "Assistant is disabled"
              }
              disabled={!aiEnabled || sending}
              className="max-h-28 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || !aiEnabled || sending}
              aria-label="Send message"
              className="rounded-lg bg-primary p-2.5 text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            AI can be inaccurate. Not financial advice.
          </p>
        </div>
      </div>
    </>
  );
}
