"use client";

import { useEffect, useState } from "react";
import { apiFetch, getCachedResponse } from "@/lib/api";
import type { CommitItem, DeveloperActivity, Repository } from "@/lib/types";
import { CommitCard } from "@/components/CommitCard";
import { DateFilterBar, getTodayDateFilter, type DateRangeFilter } from "@/components/DateFilterBar";
import { CommitListSkeleton } from "@/components/Skeletons";

export default function CommitsPage() {
  const [commits, setCommits] = useState<CommitItem[]>([]);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [developers, setDevelopers] = useState<DeveloperActivity[]>([]);
  const [repoId, setRepoId] = useState<string>("");
  const [developerLogin, setDeveloperLogin] = useState<string>("");
  const [riskLevel, setRiskLevel] = useState<string>("");
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>(() => getTodayDateFilter());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedRepos = getCachedResponse<Repository[]>("/repositories");
    if (cachedRepos) setRepos(cachedRepos);
    const cachedDevs = getCachedResponse<DeveloperActivity[]>("/commits/developers");
    if (cachedDevs) setDevelopers(cachedDevs);

    apiFetch<Repository[]>("/repositories").then(setRepos).catch(console.error);
    apiFetch<DeveloperActivity[]>("/commits/developers").then(setDevelopers).catch(console.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ limit: "50" });
    if (repoId) params.set("repository_id", repoId);
    if (developerLogin) params.set("developer_login", developerLogin);
    if (riskLevel) params.set("risk_level", riskLevel);
    if (dateFilter.startDate) params.set("start_date", dateFilter.startDate);
    if (dateFilter.endDate) params.set("end_date", dateFilter.endDate);

    const path = `/commits?${params.toString()}`;
    const cached = getCachedResponse<CommitItem[]>(path);
    if (cached) {
      setCommits(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    apiFetch<CommitItem[]>(path)
      .then((list) => {
        if (!cancelled) setCommits(list);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [repoId, developerLogin, riskLevel, dateFilter]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Commit Insights</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            AI-explained code changes, bug fixes, and business impact ({dateFilter.label}).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <select
            value={developerLogin}
            onChange={(e) => setDeveloperLogin(e.target.value)}
            className="w-full lg:w-auto min-w-0 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Committers</option>
            {developers.map((d) => (
              <option key={d.id} value={d.github_login}>
                {d.display_name || d.github_login}
              </option>
            ))}
          </select>

          <select
            value={repoId}
            onChange={(e) => setRepoId(e.target.value)}
            className="w-full lg:w-auto min-w-0 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Repositories</option>
            {repos.map((r) => (
              <option key={r.id} value={r.id}>
                {r.full_name}
              </option>
            ))}
          </select>

          <select
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
            className="w-full lg:w-auto min-w-0 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 transition-colors hover:border-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
            <option value="critical">Critical Risk</option>
          </select>
        </div>
      </div>

      <DateFilterBar onChange={setDateFilter} />

      {loading ? (
        <CommitListSkeleton count={3} />
      ) : commits.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500 animate-fade-in">
          No commits match your current filters ({dateFilter.label}).
        </div>
      ) : (
        <div className="space-y-4 animate-page-enter">
          {commits.map((commit) => (
            <CommitCard key={commit.id} commit={commit} />
          ))}
        </div>
      )}
    </div>
  );
}
