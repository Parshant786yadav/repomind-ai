"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import type { ExecutiveDeveloperSummary } from "@/lib/types";

export function DeveloperWorkChart({
  developers,
  periodLabel,
}: {
  developers: ExecutiveDeveloperSummary[];
  periodLabel: string;
}) {
  const [metric, setMetric] = useState<"lines" | "commits">("lines");

  if (!developers || developers.length === 0) {
    return null;
  }

  const values = developers.map((d) =>
    metric === "lines" ? d.additions + d.deletions : d.commit_count
  );
  const maxVal = Math.max(...values, 1);

  const sorted = [...developers].sort((a, b) => {
    const va = metric === "lines" ? a.additions + a.deletions : a.commit_count;
    const vb = metric === "lines" ? b.additions + b.deletions : b.commit_count;
    return vb - va;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600 shrink-0" />
            <span className="truncate">Developer Work Comparison ({periodLabel})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Relative engineering output per contributor based on{" "}
            {metric === "lines" ? "total code lines changed" : "commit count"}.
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg text-xs font-medium shrink-0">
          <button
            type="button"
            onClick={() => setMetric("lines")}
            className={`px-3 py-1.5 sm:py-1 rounded-md tap-smooth ${
              metric === "lines"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Code Changes
          </button>
          <button
            type="button"
            onClick={() => setMetric("commits")}
            className={`px-3 py-1.5 sm:py-1 rounded-md tap-smooth ${
              metric === "commits"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Commits
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="min-w-max sm:min-w-0 flex items-end justify-around gap-3 sm:gap-4 pt-4">
          {sorted.map((dev, idx) => {
            const val = metric === "lines" ? dev.additions + dev.deletions : dev.commit_count;
            const pct = Math.max(8, Math.round((val / maxVal) * 100));
            const isTop = idx === 0;

            return (
              <div
                key={`${dev.github_login || dev.author_name}-${idx}`}
                className="w-24 sm:flex-1 sm:max-w-[140px] flex flex-col items-center group shrink-0"
              >
                <div className="w-full h-48 flex flex-col items-center justify-end border-b border-slate-200 pb-2">
                  <div className="text-[11px] font-semibold text-slate-700 mb-1.5 text-center whitespace-nowrap">
                    {metric === "lines" ? (
                      <span>
                        {val.toLocaleString()} <span className="text-slate-400 font-normal">lines</span>
                      </span>
                    ) : (
                      <span>
                        {val} <span className="text-slate-400 font-normal">{val === 1 ? "commit" : "commits"}</span>
                      </span>
                    )}
                  </div>

                  <div className="w-full flex items-end justify-center h-36">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-10 sm:w-16 rounded-t-xl transition-all duration-500 ease-out shadow-sm group-hover:scale-x-105 group-hover:shadow-md ${
                        isTop
                          ? "bg-gradient-to-t from-indigo-600 to-indigo-400"
                          : "bg-gradient-to-t from-sky-500 to-sky-300"
                      }`}
                      title={`${dev.author_name}: ${dev.commit_count} commits (+${dev.additions} / -${dev.deletions})`}
                    />
                  </div>
                </div>

                <div className="w-full text-center pt-2 px-1">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {dev.author_name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {dev.commit_count} {dev.commit_count === 1 ? "commit" : "commits"}
                  </div>
                  <div className="text-[10px] truncate">
                    <span className="text-emerald-600">+{dev.additions}</span>{" "}
                    <span className="text-rose-600">-{dev.deletions}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
