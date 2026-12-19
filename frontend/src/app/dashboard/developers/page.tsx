"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, GitCommit, Clock } from "lucide-react";
import { apiFetch, getCachedResponse } from "@/lib/api";
import type { DeveloperActivity } from "@/lib/types";
import { DateFilterBar, getTodayDateFilter, type DateRangeFilter } from "@/components/DateFilterBar";
import { DeveloperCardsSkeleton } from "@/components/Skeletons";

export default function DevelopersPage() {
  const [developers, setDevelopers] = useState<DeveloperActivity[]>([]);
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>(() => getTodayDateFilter());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (dateFilter.startDate) params.set("start_date", dateFilter.startDate);
    if (dateFilter.endDate) params.set("end_date", dateFilter.endDate);

    const path = `/commits/developers?${params.toString()}`;
    const cached = getCachedResponse<DeveloperActivity[]>(path);
    if (cached) {
      setDevelopers(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    apiFetch<DeveloperActivity[]>(path)
      .then((list) => {
        if (!cancelled) setDevelopers(list);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dateFilter]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Developer Activity Timeline</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Verified GitHub commit attribution, focus areas, and engineering velocity ({dateFilter.label}).
        </p>
      </div>

      <DateFilterBar onChange={setDateFilter} />

      {loading ? (
        <DeveloperCardsSkeleton count={4} />
      ) : developers.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 sm:p-10 text-center text-sm text-slate-500 animate-fade-in">
          No developer activity recorded for <strong>{dateFilter.label}</strong>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-page-enter">
          {developers.map((dev) => (
            <div
              key={dev.id}
              className="bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-4 sm:p-5 shadow-sm transition-all duration-200 ease-out"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center shrink-0">
                    {(dev.display_name || dev.github_login).slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 truncate">
                        {dev.display_name || dev.github_login}
                      </span>
                      {dev.is_verified && (
                        <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-label="Verified GitHub Identity" />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 truncate">@{dev.github_login}</div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
                    <GitCommit className="h-4 w-4 text-indigo-600" />
                    {dev.commit_count} {dev.commit_count === 1 ? "commit" : "commits"}
                  </div>
                  <div className="text-xs text-slate-500">
                    <span className="text-emerald-600">+{dev.additions}</span>{" "}
                    <span className="text-rose-600">-{dev.deletions}</span>
                  </div>
                </div>
              </div>

              {dev.recent_focus.length > 0 && (
                <div className="mt-4">
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5">
                    Recent Focus Areas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dev.recent_focus.map((area) => (
                      <span
                        key={area}
                        className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {dev.last_active_at && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  Last active {new Date(dev.last_active_at).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
