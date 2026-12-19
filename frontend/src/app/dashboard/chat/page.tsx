"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { History, Loader2, MessageSquarePlus, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ChatMessage, ChatSession, Repository } from "@/lib/types";
import { EvidenceBadgeList } from "@/components/EvidenceBadgeList";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

const SUGGESTED_PROMPTS = [
  "What bugs were fixed this week and what was their business impact?",
  "Which developer worked on authentication or billing recently?",
];

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSessionsMobile, setShowSessionsMobile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadSessions = async () => {
    const list = await apiFetch<ChatSession[]>("/chat/sessions");
    setSessions(list);
    if (list.length > 0 && !activeSession) {
      setActiveSession(list[0]);
    }
  };

  useEffect(() => {
    loadSessions().catch(console.error);
    apiFetch<Repository[]>("/repositories").then(setRepos).catch(console.error);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages.length, sending]);

  const handleNewSession = async () => {
    setErrorMsg(null);
    try {
      const created = await apiFetch<ChatSession>("/chat/sessions", {
        method: "POST",
        body: JSON.stringify({
          repository_id: selectedRepoId || null,
          title: "New Executive Query",
        }),
      });
      setSessions((prev) => [created, ...prev]);
      setActiveSession(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not start a new chat session");
    }
  };

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || sending) return;

    setErrorMsg(null);
    setInput("");
    setSending(true);

    let session = activeSession;
    try {
      if (!session) {
        session = await apiFetch<ChatSession>("/chat/sessions", {
          method: "POST",
          body: JSON.stringify({
            repository_id: selectedRepoId || null,
            title: question.slice(0, 60),
          }),
        });
        setSessions((prev) => [session!, ...prev]);
        setActiveSession(session);
      }

      const optimisticUserMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        session_id: session.id,
        role: "user",
        content: question,
        evidence_citations: [],
        created_at: new Date().toISOString(),
      };

      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, optimisticUserMsg] } : prev
      );

      const assistantMsg = await apiFetch<ChatMessage>(`/chat/sessions/${session.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ content: question }),
      });

      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, assistantMsg] } : prev
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to get AI response. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendQuestion(input);
  };

  const sessionsPanel = (
    <div className="flex flex-col h-full">
      <button
        onClick={() => {
          handleNewSession();
          setShowSessionsMobile(false);
        }}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 px-3 rounded-lg mb-3 shadow-sm tap-smooth"
      >
        <MessageSquarePlus className="h-4 w-4" />
        New Chat
      </button>

      <select
        value={selectedRepoId}
        onChange={(e) => setSelectedRepoId(e.target.value)}
        className="w-full border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-slate-700 mb-4 bg-white transition-colors hover:border-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="">All Repositories</option>
        {repos.map((r) => (
          <option key={r.id} value={r.id}>
            {r.full_name}
          </option>
        ))}
      </select>

      <div className="flex-1 overflow-y-auto space-y-1">
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => {
              setActiveSession(s);
              setErrorMsg(null);
              setShowSessionsMobile(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium truncate tap-smooth ${
              activeSession?.id === s.id
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative h-[calc(100dvh-6rem)] sm:h-[calc(100dvh-6.5rem)] lg:h-[calc(100dvh-4rem)] flex gap-4 lg:gap-6">
      {/* Desktop Sessions Sidebar */}
      <div className="hidden md:flex w-64 bg-white border border-slate-200 rounded-xl p-4 flex-col shrink-0 shadow-sm">
        {sessionsPanel}
      </div>

      {/* Mobile Sessions Drawer */}
      {showSessionsMobile &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm animate-fade-in"
              onClick={() => setShowSessionsMobile(false)}
            />
            <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 p-4 flex flex-col shadow-xl animate-slide-in-left">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-900">Chat History</span>
                <button
                  type="button"
                  onClick={() => setShowSessionsMobile(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 tap-smooth"
                  aria-label="Close chat history"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{sessionsPanel}</div>
            </div>
          </div>,
          document.body
        )}

      <div className="flex-1 bg-white border border-slate-200 rounded-xl flex flex-col min-w-0 shadow-sm">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowSessionsMobile(true)}
              className="md:hidden p-1.5 -ml-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0 tap-smooth"
              aria-label="Open chat history"
            >
              <History className="h-4 w-4" />
            </button>
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <h1 className="font-semibold text-slate-900 text-sm sm:text-base truncate">
              Repostory Executive AI Chat
            </h1>
          </div>

          <button
            type="button"
            onClick={handleNewSession}
            className="md:hidden inline-flex items-center gap-1 text-xs font-medium bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-lg shrink-0 tap-smooth"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start justify-between gap-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 animate-slide-down">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-0.5 rounded hover:bg-rose-100 shrink-0 tap-smooth"
                aria-label="Dismiss error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {(!activeSession || activeSession.messages.length === 0) && (
            <div className="text-center py-10 sm:py-16 text-sm text-slate-500 max-w-md mx-auto animate-fade-in">
              Ask anything about your engineering team&apos;s work, for example:
              <div className="mt-4 space-y-2 text-xs">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => sendQuestion(prompt)}
                    className="w-full text-left bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 px-3.5 py-2.5 rounded-lg transition-colors tap-smooth"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSession?.messages.map((m) => (
            <div
              key={m.id}
              className={`flex animate-slide-down ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] lg:max-w-3xl min-w-0 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm shadow-sm ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-50 border border-slate-200 text-slate-800"
                }`}
              >
                {m.role === "user" ? (
                  <div className="whitespace-pre-wrap leading-relaxed break-words">{m.content}</div>
                ) : (
                  <MarkdownRenderer content={m.content} />
                )}
                {m.role === "assistant" && m.evidence_citations.length > 0 && (
                  <EvidenceBadgeList citations={m.evidence_citations} />
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start animate-fade-in">
              <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-dot-1" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-dot-2" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-dot-3" />
                </span>
                Searching repository AST &amp; commit history...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-slate-200 flex gap-2 sm:gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about project history, developers, or changes..."
            className="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 sm:px-4 py-2.5 text-base sm:text-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3.5 sm:px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 shrink-0 shadow-sm tap-smooth"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
