"use client";

import { useEffect, useState } from "react";
import { History, MessageSquarePlus, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ChatMessage, ChatSession, Repository } from "@/lib/types";
import { EvidenceBadgeList } from "@/components/EvidenceBadgeList";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [selectedRepoId, setSelectedRepoId] = useState<string>("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [showSessionsMobile, setShowSessionsMobile] = useState(false);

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

  const handleNewSession = async () => {
    const created = await apiFetch<ChatSession>("/chat/sessions", {
      method: "POST",
      body: JSON.stringify({
        repository_id: selectedRepoId || null,
        title: "New Executive Query",
      }),
    });
    setSessions((prev) => [created, ...prev]);
    setActiveSession(created);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    let session = activeSession;
    if (!session) {
      session = await apiFetch<ChatSession>("/chat/sessions", {
        method: "POST",
        body: JSON.stringify({
          repository_id: selectedRepoId || null,
          title: input.slice(0, 60),
        }),
      });
      setSessions((prev) => [session!, ...prev]);
      setActiveSession(session);
    }

    const question = input.trim();
    setInput("");
    setSending(true);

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

    try {
      const assistantMsg = await apiFetch<ChatMessage>(`/chat/sessions/${session.id}/messages`, {
        method: "POST",
        body: JSON.stringify({ content: question }),
      });

      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, assistantMsg] } : prev
      );
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const sessionsPanel = (
    <div className="flex flex-col h-full">
      <button
        onClick={() => {
          handleNewSession();
          setShowSessionsMobile(false);
        }}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 px-3 rounded-lg mb-3"
      >
        <MessageSquarePlus className="h-4 w-4" />
        New Chat
      </button>

      <select
        value={selectedRepoId}
        onChange={(e) => setSelectedRepoId(e.target.value)}
        className="w-full border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-slate-700 mb-4 bg-white"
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
              setShowSessionsMobile(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium truncate ${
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
      <div className="hidden md:flex w-64 bg-white border border-slate-200 rounded-xl p-4 flex-col shrink-0">
        {sessionsPanel}
      </div>

      {/* Mobile Sessions Drawer */}
      {showSessionsMobile && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setShowSessionsMobile(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 p-4 flex flex-col shadow-xl">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-900">Chat History</span>
              <button
                type="button"
                onClick={() => setShowSessionsMobile(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close chat history"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{sessionsPanel}</div>
          </div>
        </div>
      )}

      <div className="flex-1 bg-white border border-slate-200 rounded-xl flex flex-col min-w-0">
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowSessionsMobile(true)}
              className="md:hidden p-1.5 -ml-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
              aria-label="Open chat history"
            >
              <History className="h-4 w-4" />
            </button>
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <h1 className="font-semibold text-slate-900 text-sm sm:text-base truncate">
              RepoMind Executive AI Chat
            </h1>
          </div>

          <button
            type="button"
            onClick={handleNewSession}
            className="md:hidden inline-flex items-center gap-1 text-xs font-medium bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-lg shrink-0"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {(!activeSession || activeSession.messages.length === 0) && (
            <div className="text-center py-10 sm:py-16 text-sm text-slate-500 max-w-md mx-auto">
              Ask anything about your engineering team&apos;s work, for example:
              <div className="mt-4 space-y-2 text-xs text-indigo-600">
                <div className="bg-indigo-50 px-3 py-2 rounded-lg">
                  &ldquo;What bugs were fixed this week and what was their business impact?&rdquo;
                </div>
                <div className="bg-indigo-50 px-3 py-2 rounded-lg">
                  &ldquo;Which developer worked on authentication or billing recently?&rdquo;
                </div>
              </div>
            </div>
          )}

          {activeSession?.messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] lg:max-w-3xl min-w-0 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm ${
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
            <div className="text-xs text-slate-400 italic">
              Searching repository AST &amp; commit history...
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-slate-200 flex gap-2 sm:gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about project history, developers, or changes..."
            className="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 sm:px-4 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3.5 sm:px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 sm:gap-2 shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
