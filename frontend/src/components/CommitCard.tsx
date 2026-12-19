"use client";

import { useState } from "react";
import { BadgeCheck, Bug, ChevronDown, PlusCircle, Sparkles, Wrench } from "lucide-react";
import type { CommitItem } from "@/lib/types";
import { EvidenceBadgeList } from "./EvidenceBadgeList";

const RISK_STYLES: Record<string, string> = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  high: "bg-orange-50 text-orange-700 border-orange-200",
  critical: "bg-rose-50 text-rose-700 border-rose-200",
};

export function CommitCard({ commit }: { commit: CommitItem }) {
  const [expanded, setExpanded] = useState(false);
  const analysis = commit.analysis;
  const initials = (commit.author_name || "U").slice(0, 2).toUpperCase();
  const totalLines = commit.additions + commit.deletions;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 ease-out">
      {/* Executive Header: Person Name + Work Volume + Date + Risk */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-900 text-base">
                {commit.author_name}
              </span>
              {commit.verified_signature && (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
              {analysis?.developer_focus && (
                <span className="text-[11px] font-medium bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                  {analysis.developer_focus}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
              <span className="font-medium text-slate-700">
                {commit.files_changed.length}{" "}
                {commit.files_changed.length === 1 ? "file" : "files"} updated
              </span>
              <span>•</span>
              <span>
                {totalLines.toLocaleString()} code lines changed (
                <span className="text-emerald-600 font-medium">+{commit.additions} added</span>
                {", "}
                <span className="text-rose-600 font-medium">-{commit.deletions} removed</span>)
              </span>
              <span>•</span>
              <span>{new Date(commit.committed_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {analysis && (
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border capitalize shrink-0 ${
              RISK_STYLES[analysis.risk_level] || RISK_STYLES.low
            }`}
          >
            {analysis.risk_level} risk
          </span>
        )}
      </div>

      {/* Plain-English Summary */}
      <div className="mt-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
          What Was Done
        </div>
        <h3 className="text-base font-semibold text-slate-900 leading-relaxed">
          {analysis ? analysis.plain_english_summary : commit.message}
        </h3>
      </div>

      {analysis && (
        <div className="mt-4 space-y-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Why It Matters (Business Impact)
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">{analysis.business_impact}</p>
          </div>

          {(analysis.features_added.length > 0 ||
            analysis.features_modified.length > 0 ||
            analysis.bugs_fixed.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {analysis.features_added.length > 0 && (
                <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-2">
                    <PlusCircle className="h-3.5 w-3.5" />
                    New Capabilities
                  </div>
                  <ul className="text-xs text-emerald-900 space-y-1.5 list-disc list-inside">
                    {analysis.features_added.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.features_modified.length > 0 && (
                <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-800 mb-2">
                    <Wrench className="h-3.5 w-3.5" />
                    Improvements
                  </div>
                  <ul className="text-xs text-blue-900 space-y-1.5 list-disc list-inside">
                    {analysis.features_modified.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.bugs_fixed.length > 0 && (
                <div className="bg-purple-50/60 border border-purple-100 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-800 mb-2">
                    <Bug className="h-3.5 w-3.5" />
                    Issues Fixed
                  </div>
                  <ul className="text-xs text-purple-900 space-y-1.5 list-disc list-inside">
                    {analysis.bugs_fixed.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Expandable Technical Evidence Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium tap-smooth"
        >
          {expanded ? "Hide Technical Details" : "View Technical Evidence & Files"}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      <div className="accordion-grid" data-open={expanded}>
        <div className="accordion-inner">
          <div className="mt-3 space-y-3">
            {analysis && <EvidenceBadgeList citations={analysis.evidence_citations} />}
            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 break-words">
              {commit.repository_name && (
                <div>
                  <span className="font-semibold text-slate-700">Project:</span> {commit.repository_name} (branch{" "}
                  <span className="font-mono">{commit.branch}</span>)
                </div>
              )}
              <div>
                <span className="font-semibold text-slate-700">Reference ID:</span>{" "}
                <span className="font-mono">{commit.sha.slice(0, 7)}</span>
                {commit.author_github_login && ` • @${commit.author_github_login}`}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Developer Note:</span> {commit.message}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
