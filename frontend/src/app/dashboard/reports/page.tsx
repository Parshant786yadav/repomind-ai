"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Calendar, CheckCircle2, FileBarChart, Loader2, X } from "lucide-react";
import { apiFetch, getCachedResponse } from "@/lib/api";
import type { ActivityReport } from "@/lib/types";
import { EvidenceBadgeList } from "@/components/EvidenceBadgeList";
import { ReportsSkeleton } from "@/components/Skeletons";

export default function ReportsPage() {
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingType, setGeneratingType] = useState<"daily" | "weekly" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedResponse<ActivityReport[]>("/reports");
    if (cached) {
      setReports(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    apiFetch<ActivityReport[]>("/reports")
      .then((list) => {
        if (!cancelled) setReports(list);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Failed to load activity reports");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleGenerate = async (periodType: "daily" | "weekly") => {
    setErrorMsg(null);
    setGeneratingType(periodType);
    try {
      const created = await apiFetch<ActivityReport>("/reports/generate", {
        method: "POST",
        body: JSON.stringify({ period_type: periodType }),
      });
      setReports((prev) => [created, ...prev]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to generate report");
    } finally {
      setGeneratingType(null);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Activity Reports</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Automated daily and weekly executive summaries of engineering output and risks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => handleGenerate("daily")}
            disabled={generatingType !== null}
            className="flex-1 sm:flex-initial justify-center border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg inline-flex items-center gap-2 whitespace-nowrap tap-smooth"
          >
            {generatingType === "daily" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {generatingType === "daily" ? "Generating..." : "Generate Daily"}
          </button>
          <button
            onClick={() => handleGenerate("weekly")}
            disabled={generatingType !== null}
            className="flex-1 sm:flex-initial justify-center bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg inline-flex items-center gap-2 whitespace-nowrap shadow-sm tap-smooth"
          >
            {generatingType === "weekly" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {generatingType === "weekly" ? "Generating..." : "Generate Weekly"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start justify-between gap-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-4 py-3 animate-slide-down">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="p-0.5 rounded hover:bg-rose-100 shrink-0 tap-smooth"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading ? (
        <ReportsSkeleton count={2} />
      ) : reports.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 sm:p-10 text-center text-sm text-slate-500 animate-fade-in">
          No reports generated yet. Click &ldquo;Generate Weekly&rdquo; or &ldquo;Generate Daily&rdquo; above.
        </div>
      ) : (
        <div className="space-y-5 animate-page-enter">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-4 sm:p-6 shadow-sm space-y-4 transition-all duration-200 ease-out"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="uppercase font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                      {report.period_type}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(report.period_start).toLocaleDateString()} –{" "}
                      {new Date(report.period_end).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>{report.commit_count} commits</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileBarChart className="h-5 w-5 text-indigo-600" />
                    {report.title}
                  </h2>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{report.executive_summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.highlights.length > 0 && (
                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Key Highlights
                    </div>
                    <ul className="text-xs text-emerald-900 space-y-1.5 list-disc list-inside">
                      {report.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.risk_alerts.length > 0 && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      Risk Alerts
                    </div>
                    <ul className="text-xs text-amber-900 space-y-1.5 list-disc list-inside">
                      {report.risk_alerts.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {report.developer_contributions.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Developer Contributions
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {report.developer_contributions.map((dc, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                      >
                        <span className="font-semibold text-slate-800">{dc.developer}</span>
                        <span className="text-slate-500"> • {dc.commits} commits</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <EvidenceBadgeList citations={report.evidence_citations} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
