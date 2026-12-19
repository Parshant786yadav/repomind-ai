"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  Bug,
  ExternalLink,
  GitBranch,
  Globe,
  Lock,
  PlusCircle,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { apiFetch, getCachedResponse } from "@/lib/api";
import type {
  CommitItem,
  DashboardOverview,
  DeveloperActivity,
  ExecutiveSummaryResponse,
  Repository,
} from "@/lib/types";
import { CommitCard } from "@/components/CommitCard";
import { DateFilterBar, getTodayDateFilter, type DateRangeFilter } from "@/components/DateFilterBar";
import { DeveloperWorkChart } from "@/components/DeveloperWorkChart";
import { CommitListSkeleton, ExecutiveSummarySkeleton } from "@/components/Skeletons";

type ModalSection = "repositories" | "commits" | "developers" | "alerts" | null;

const RISK_STYLES: Record<string, string> = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  high: "bg-orange-50 text-orange-700 border-orange-200",
  critical: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function DashboardOverviewPage() {
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>(() => getTodayDateFilter());
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [execSummary, setExecSummary] = useState<ExecutiveSummaryResponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [developers, setDevelopers] = useState<DeveloperActivity[]>([]);
  const [activeModal, setActiveModal] = useState<ModalSection>(null);
  const [modalCommits, setModalCommits] = useState<CommitItem[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  const buildDateParams = useCallback((filter: DateRangeFilter) => {
    const params = new URLSearchParams();
    if (filter.startDate) params.set("start_date", filter.startDate);
    if (filter.endDate) params.set("end_date", filter.endDate);
    return params;
  }, []);

  const modalReqIdRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const ovPath = `/repositories/overview?${buildDateParams(dateFilter).toString()}`;
    const sumPath = `/commits/executive-summary?${buildDateParams(dateFilter).toString()}`;
    const devPath = `/commits/developers?${buildDateParams(dateFilter).toString()}`;

    const cachedOv = getCachedResponse<DashboardOverview>(ovPath);
    const cachedEs = getCachedResponse<ExecutiveSummaryResponse>(sumPath);
    const cachedRepos = getCachedResponse<Repository[]>("/repositories");
    const cachedDevs = getCachedResponse<DeveloperActivity[]>(devPath);

    if (cachedOv) setOverview(cachedOv);
    if (cachedRepos) setRepos(cachedRepos);
    if (cachedDevs) setDevelopers(cachedDevs);
    if (cachedEs) {
      setExecSummary(cachedEs);
      setSummaryLoading(false);
    } else {
      setSummaryLoading(true);
    }

    // Fast DB queries render KPIs, repos, and developers immediately without waiting for LLM summary
    apiFetch<DashboardOverview>(ovPath)
      .then((ov) => {
        if (!cancelled) setOverview(ov);
      })
      .catch(console.error);

    apiFetch<Repository[]>("/repositories")
      .then((rp) => {
        if (!cancelled) setRepos(rp);
      })
      .catch(console.error);

    apiFetch<DeveloperActivity[]>(devPath)
      .then((dv) => {
        if (!cancelled) setDevelopers(dv);
      })
      .catch(console.error);

    // Executive summary runs independently (may invoke LLM on cold cache)
    apiFetch<ExecutiveSummaryResponse>(sumPath)
      .then((es) => {
        if (!cancelled) setExecSummary(es);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setSummaryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateFilter, buildDateParams]);

  const openSectionModal = async (section: ModalSection) => {
    setActiveModal(section);
    if (section === "commits" || section === "alerts") {
      const reqId = ++modalReqIdRef.current;
      setModalLoading(true);
      setModalCommits([]);
      const params = buildDateParams(dateFilter);
      params.set("limit", "50");
      if (section === "alerts") {
        params.set("risk_level", "high,critical");
      }
      try {
        const list = await apiFetch<CommitItem[]>(`/commits?${params.toString()}`);
        if (modalReqIdRef.current === reqId) {
          setModalCommits(list);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (modalReqIdRef.current === reqId) {
          setModalLoading(false);
        }
      }
    }
  };

  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeModal]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Executive Overview</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Plain-English engineering activity, business impact, and project progress ({dateFilter.label}).
          </p>
        </div>
        <Link
          href="/dashboard/repositories"
          className="inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 sm:py-2 rounded-lg shadow-sm tap-smooth w-full sm:w-auto shrink-0"
        >
          Connect Repository
        </Link>
      </div>

      <DateFilterBar onChange={setDateFilter} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => openSectionModal("repositories")}
          className="text-left bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-5 tap-smooth cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Connected Repositories</span>
            <GitBranch className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {overview?.total_repositories ?? 0}
          </div>
          <div className="text-[11px] text-indigo-600 font-medium mt-1">Click to view details →</div>
        </button>

        <button
          type="button"
          onClick={() => openSectionModal("commits")}
          className="text-left bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-5 tap-smooth cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Analyzed Commits</span>
            <Sparkles className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {overview?.analyzed_commits ?? 0}
            <span className="text-xs font-normal text-slate-400 ml-1">
              / {overview?.total_commits ?? 0}
            </span>
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">Click to view commits →</div>
        </button>

        <button
          type="button"
          onClick={() => openSectionModal("developers")}
          className="text-left bg-white border border-slate-200 hover:border-sky-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-5 tap-smooth cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Active Developers</span>
            <Users className="h-4 w-4 text-sky-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {overview?.active_developers ?? 0}
          </div>
          <div className="text-[11px] text-sky-600 font-medium mt-1">Click to view activity →</div>
        </button>

        <button
          type="button"
          onClick={() => openSectionModal("alerts")}
          className="text-left bg-white border border-slate-200 hover:border-amber-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-5 tap-smooth cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>High-Risk Alerts</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {overview?.high_risk_alerts ?? 0}
          </div>
          <div className="text-[11px] text-amber-600 font-medium mt-1">Click to inspect alerts →</div>
        </button>
      </div>

      {repos.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Repository Indexing Progress</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {repos.map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => openSectionModal("repositories")}
                className="text-left border border-slate-200 hover:border-indigo-300 hover:shadow-sm hover:-translate-y-0.5 rounded-lg p-3.5 bg-slate-50/50 tap-smooth cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 truncate">{r.full_name}</span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 capitalize">
                    {r.index_status === "paused" ? "Stopped" : r.index_status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1.5">
                  {r.total_files} files • {r.total_symbols} AST symbols indexed
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Developer Work Comparison Chart */}
      {execSummary && execSummary.developer_summaries.length > 0 && (
        <DeveloperWorkChart
          developers={execSummary.developer_summaries}
          periodLabel={dateFilter.label}
        />
      )}

      {/* Combined Business Impact Summary + Per-Developer Summaries */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600 shrink-0" />
            <span>Business Impact Summaries ({dateFilter.label})</span>
          </h2>
          <Link href="/dashboard/commits" className="text-xs font-medium text-indigo-600 hover:underline shrink-0">
            View individual commits →
          </Link>
        </div>

        {summaryLoading ? (
          <ExecutiveSummarySkeleton />
        ) : !execSummary || execSummary.total_commits === 0 || !execSummary.overall_summary ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 sm:p-10 text-center text-sm text-slate-500 animate-fade-in">
            No commits recorded for <strong>{dateFilter.label}</strong>. Select <strong>All</strong> or another date range above.
          </div>
        ) : (
          <div className="space-y-5 animate-page-enter">
            {/* Combined Project-Wide Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
                    {execSummary.total_commits} {execSummary.total_commits === 1 ? "Commit" : "Commits"} Total
                  </span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                    {execSummary.active_developers}{" "}
                    {execSummary.active_developers === 1 ? "Contributor" : "Contributors"}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${
                    RISK_STYLES[execSummary.overall_summary.risk_level] || RISK_STYLES.low
                  }`}
                >
                  {execSummary.overall_summary.risk_level} overall risk
                </span>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Combined Engineering Summary
                </div>
                <p className="text-base text-slate-900 leading-relaxed font-medium">
                  {execSummary.overall_summary.summary}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Overall Project &amp; Business Impact
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {execSummary.overall_summary.business_impact}
                </p>
              </div>

              {(execSummary.overall_summary.features_added.length > 0 ||
                execSummary.overall_summary.bugs_fixed.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {execSummary.overall_summary.features_added.length > 0 && (
                    <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-2">
                        <PlusCircle className="h-4 w-4" />
                        Key Additions &amp; Capabilities
                      </div>
                      <ul className="text-xs text-emerald-900 space-y-1.5 list-disc list-inside">
                        {execSummary.overall_summary.features_added.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {execSummary.overall_summary.bugs_fixed.length > 0 && (
                    <div className="bg-purple-50/60 border border-purple-100 rounded-xl p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-800 mb-2">
                        <Bug className="h-4 w-4" />
                        Issues &amp; Bugs Resolved
                      </div>
                      <ul className="text-xs text-purple-900 space-y-1.5 list-disc list-inside">
                        {execSummary.overall_summary.bugs_fixed.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Per-Developer Executive Summaries */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Contributions by Developer ({execSummary.developer_summaries.length})
              </h3>
              <div className="space-y-3">
                {execSummary.developer_summaries.map((dev, idx) => (
                  <div
                    key={`${dev.github_login || dev.author_name}-${idx}`}
                    className="bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-4 sm:p-5 shadow-sm space-y-3 transition-all duration-200 ease-out"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                          {dev.author_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 text-base">
                              {dev.author_name}
                            </span>
                            {dev.is_verified && (
                              <BadgeCheck
                                className="h-4 w-4 text-emerald-600"
                                aria-label="Verified GitHub Identity"
                              />
                            )}
                          </div>
                          {dev.github_login && (
                            <div className="text-xs text-slate-500">@{dev.github_login}</div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                          {dev.commit_count} {dev.commit_count === 1 ? "commit" : "commits"}
                        </span>
                        <span className="text-emerald-600 font-medium">+{dev.additions}</span>
                        <span className="text-rose-600 font-medium">-{dev.deletions}</span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">{dev.summary}</p>

                    {dev.focus_areas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {dev.focus_areas.map((area) => (
                          <span
                            key={area}
                            className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {activeModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
            onClick={() => setActiveModal(null)}
          >
          <div
            className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] flex flex-col animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {activeModal === "repositories" && "Connected Repositories"}
                  {activeModal === "commits" && `Analyzed Commits (${dateFilter.label})`}
                  {activeModal === "developers" && `Active Developers (${dateFilter.label})`}
                  {activeModal === "alerts" && `High-Risk Alerts (${dateFilter.label})`}
                </h3>
                <p className="text-xs text-slate-500 truncate">Filtered by: {dateFilter.label}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 tap-smooth"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {activeModal === "repositories" &&
                (repos.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">No repositories connected yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {repos.map((r) => (
                      <div key={r.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <GitBranch className="h-4 w-4 text-indigo-600 shrink-0" />
                            <span className="font-semibold text-slate-900 truncate">{r.full_name}</span>
                            {r.is_private ? (
                              <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            )}
                          </div>
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 capitalize">
                            {r.index_status === "paused" ? "Stopped" : r.index_status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600">
                          Branch: <span className="font-mono">{r.default_branch}</span> • {r.total_files} files •{" "}
                          {r.total_symbols} AST symbols
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                          <Link href="/dashboard/repositories" className="text-indigo-600 font-medium hover:underline">
                            Manage Repository →
                          </Link>
                          <a
                            href={r.html_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                          >
                            GitHub <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

              {(activeModal === "commits" || activeModal === "alerts") &&
                (modalLoading ? (
                  <CommitListSkeleton count={2} />
                ) : modalCommits.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8 animate-fade-in">
                    {activeModal === "alerts"
                      ? `No high-risk or critical alerts for ${dateFilter.label}.`
                      : `No commits found for ${dateFilter.label}.`}
                  </p>
                ) : (
                  <div className="space-y-4 animate-page-enter">
                    {modalCommits.map((c) => (
                      <CommitCard key={c.id} commit={c} />
                    ))}
                  </div>
                ))}

              {activeModal === "developers" &&
                (developers.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">
                    No developer activity recorded for {dateFilter.label}.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {developers.map((dev) => (
                      <div key={dev.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                              {dev.display_name || dev.github_login}
                            </span>
                            {dev.is_verified && <BadgeCheck className="h-4 w-4 text-emerald-600" />}
                          </div>
                          <span className="text-xs font-semibold text-indigo-600">{dev.commit_count} commits</span>
                        </div>
                        <div className="text-xs text-slate-500">
                          @{dev.github_login} • <span className="text-emerald-600">+{dev.additions}</span>{" "}
                          <span className="text-rose-600">-{dev.deletions}</span>
                        </div>
                        {dev.recent_focus.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {dev.recent_focus.map((f) => (
                              <span key={f} className="text-[11px] bg-white border border-slate-200 px-2 py-0.5 rounded">
                                {f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  );
}
