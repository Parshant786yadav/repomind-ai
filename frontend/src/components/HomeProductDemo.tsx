"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Bug,
  ChevronDown,
  FileBarChart,
  FileCode2,
  GitCommitHorizontal,
  MessageSquare,
  PlusCircle,
  Sparkles,
  Wrench,
} from "lucide-react";

type DemoTab = "commit" | "overview" | "chat" | "report";

const TABS: Array<{ id: DemoTab; label: string; icon: typeof Sparkles }> = [
  { id: "commit", label: "Commit Analyzer", icon: Sparkles },
  { id: "overview", label: "Developer Chart", icon: BarChart3 },
  { id: "chat", label: "Executive AI Chat", icon: MessageSquare },
  { id: "report", label: "Weekly Report", icon: FileBarChart },
];

export function HomeProductDemo() {
  const [activeTab, setActiveTab] = useState<DemoTab>("commit");
  const [showEvidence, setShowEvidence] = useState(true);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl text-left">
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" aria-hidden="true" />
          <span className="ml-2 text-xs font-mono text-slate-400">
            Interactive Output Preview • RepoMind AI Workspace
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Product capability demos">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium tap-smooth ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-6 bg-slate-100 text-slate-900">
        {activeTab === "commit" && (
          <div key="commit" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 animate-page-enter">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                  MC
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 text-sm sm:text-base">
                      Maya Chen
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified Signature
                    </span>
                    <span className="text-[11px] font-medium bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                      Webhook Security
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    3 files updated • 142 code lines changed (+118 added, -24 removed) • branch main
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                Medium Risk
              </span>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                What Was Done (Plain English)
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                Added HMAC-SHA256 webhook signature verification and duplicate delivery tracking so retried GitHub push notifications cannot trigger duplicate commit analysis jobs.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                Why It Matters (Business Impact)
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                Prevents unauthorized webhook calls and cuts wasted LLM analysis costs when GitHub retries timed-out deliveries.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1.5">
                  <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  New Capabilities
                </div>
                <p className="text-xs text-emerald-900">
                  Idempotent X-GitHub-Delivery log deduplication before queuing Celery tasks.
                </p>
              </div>
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800 mb-1.5">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Improvements
                </div>
                <p className="text-xs text-blue-900">
                  Constant-time HMAC comparison for incoming GitHub webhook payloads.
                </p>
              </div>
              <div className="bg-purple-50/70 border border-purple-100 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-800 mb-1.5">
                  <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                  Issues Fixed
                </div>
                <p className="text-xs text-purple-900">
                  Eliminated duplicate commit ingestion during rapid sequential pushes.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Sample based on RepoMind AI webhook architecture
              </span>
              <button
                type="button"
                onClick={() => setShowEvidence((prev) => !prev)}
                aria-expanded={showEvidence}
                className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium tap-smooth"
              >
                {showEvidence ? "Hide Technical Evidence" : "View Technical Evidence"}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${
                    showEvidence ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="accordion-grid" data-open={showEvidence}>
              <div className="accordion-inner">
                <div className="space-y-2 pt-1">
                  <div className="flex items-start gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
                    <FileCode2 className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <div className="font-mono text-[11px] text-slate-700 flex flex-wrap items-center gap-2">
                      <span className="font-semibold">backend/app/api/v1/webhooks.py</span>
                      <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">L28–L64</span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <GitCommitHorizontal className="h-3 w-3" aria-hidden="true" />
                        9a4f12e
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "overview" && (
          <div key="overview" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5 animate-page-enter">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">Developer Work Comparison (Last 7 Days)</h3>
                <p className="text-xs text-slate-500">
                  Verified GitHub commit attribution and focus areas without invasive keystroke tracking.
                </p>
              </div>
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                44 Commits Analyzed
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { name: "Maya Chen", lines: "1,420", commits: 16, pct: "h-28", focus: "Webhook Security", barColor: "bg-indigo-600" },
                { name: "Liam Patel", lines: "980", commits: 12, pct: "h-20", focus: "Billing & Invoices", barColor: "bg-sky-500" },
                { name: "Sofia Ruiz", lines: "740", commits: 9, pct: "h-16", focus: "AST Indexing", barColor: "bg-sky-400" },
                { name: "Noah Kim", lines: "510", commits: 7, pct: "h-12", focus: "Frontend Filters", barColor: "bg-sky-300" },
              ].map((dev) => (
                <div key={dev.name} className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 flex flex-col items-center">
                  <div className="h-32 w-full flex flex-col items-center justify-end border-b border-slate-200 pb-2">
                    <span className="text-[11px] font-semibold text-slate-700 mb-1.5">{dev.lines} lines</span>
                    <div className={`w-12 rounded-t-lg transition-all duration-500 ease-out ${dev.pct} ${dev.barColor}`} />
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-2">{dev.name}</div>
                  <div className="text-[11px] text-slate-500">{dev.commits} commits</div>
                  <span className="mt-1.5 text-[10px] font-medium bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-700">
                    {dev.focus}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div key="chat" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 animate-page-enter">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Executive AI Chat (AST + Qdrant RAG)</h3>
              <span className="text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                Org-Isolated Vector Search
              </span>
            </div>
            <div className="flex justify-end">
              <div className="bg-indigo-600 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-2xl max-w-md">
                Which changes modified authentication or multi-tenant permissions this week?
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <p className="text-sm text-slate-800 leading-relaxed">
                Two commits modified tenant verification in the API dependency layer. Organization membership is now enforced before both PostgreSQL queries and Qdrant vector searches, preventing stale workspace headers from accessing another tenant&apos;s repository chunks.
              </p>
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-700">
                  backend/app/api/deps.py • L41–L89 • get_current_org()
                </div>
                <div className="font-mono text-[11px] bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-700">
                  backend/app/services/intelligence/vector_store.py • L72–L104 • organization_id filter
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "report" && (
          <div key="report" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 animate-page-enter">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Automated Weekly Digest
                </span>
                <h3 className="text-base font-bold text-slate-900">Engineering Progress &amp; Risk Brief</h3>
              </div>
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                32 Commits Synthesized
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              This week engineering hardened webhook idempotency, updated AST incremental re-indexing for TypeScript and Python modules, and added executive date-range filters to the Overview dashboard.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-3.5">
                <div className="text-xs font-semibold text-emerald-800 mb-1.5">Key Highlights</div>
                <ul className="text-xs text-emerald-900 space-y-1 list-disc list-inside">
                  <li>Incremental Qdrant re-indexing now updates modified files only</li>
                  <li>15-day onboarding sync window prevents token spikes on legacy commits</li>
                </ul>
              </div>
              <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Risk Alerts for QA
                </div>
                <ul className="text-xs text-amber-900 space-y-1 list-disc list-inside">
                  <li>Verify token refresh flow after GitHub installation permission changes</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
