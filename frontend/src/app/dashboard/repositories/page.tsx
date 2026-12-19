"use client";

import { useEffect, useState } from "react";
import { GitBranch, Lock, Globe, RefreshCw, Plus, Trash2, ExternalLink, Loader2, X } from "lucide-react";
import { apiFetch, getCachedResponse } from "@/lib/api";
import type { Repository } from "@/lib/types";
import { RepoCardsSkeleton } from "@/components/Skeletons";

interface Installation {
  id: string;
  installation_id: number;
  account_login: string;
  account_type: string;
}

interface AvailableRepo {
  github_repo_id: number;
  full_name: string;
  name: string;
  owner_login: string;
  is_private: boolean;
  default_branch: string;
  description?: string | null;
  primary_language?: string | null;
  html_url: string;
}

export default function RepositoriesPage() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [installations, setInstallations] = useState<Installation[]>([]);
  const [selectedInstId, setSelectedInstId] = useState<number | null>(null);
  const [availableRepos, setAvailableRepos] = useState<AvailableRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [connectingId, setConnectingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: "info" | "error" } | null>(null);

  const loadAvailableRepos = async (instId: number) => {
    setSelectedInstId(instId);
    const availPath = `/github/installations/${instId}/repos`;
    const cachedAvail = getCachedResponse<AvailableRepo[]>(availPath, 120_000);
    if (cachedAvail) {
      setAvailableRepos(cachedAvail);
      setLoadingAvail(false);
    } else {
      setLoadingAvail(true);
    }
    try {
      const list = await apiFetch<AvailableRepo[]>(availPath);
      setAvailableRepos(list);
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Could not load installation repos",
        tone: "error",
      });
    } finally {
      setLoadingAvail(false);
    }
  };

  const loadData = async (autoLoadRepos = false) => {
    const cachedRepos = getCachedResponse<Repository[]>("/repositories");
    const cachedInst = getCachedResponse<Installation[]>("/github/installations");
    if (cachedRepos) {
      setRepos(cachedRepos);
      setLoading(false);
    }
    if (cachedInst) {
      setInstallations(cachedInst);
    }

    try {
      const [r, inst] = await Promise.all([
        apiFetch<Repository[]>("/repositories"),
        apiFetch<Installation[]>("/github/installations"),
      ]);
      setRepos(r);
      setInstallations(inst);
      if (inst.length > 0) {
        const targetId = selectedInstId ?? inst[0].installation_id;
        setSelectedInstId(targetId);
        if (autoLoadRepos || availableRepos.length === 0) {
          await loadAvailableRepos(targetId);
        }
      }
      return inst;
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to load repositories",
        tone: "error",
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleInstallGitHubApp = async () => {
    setInstalling(true);
    try {
      const res = await apiFetch<{ url: string }>("/github/install-url");
      window.open(res.url, "_blank");
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to get install URL",
        tone: "error",
      });
    } finally {
      setInstalling(false);
    }
  };

  const handleSyncInstallations = async () => {
    setSyncing(true);
    setStatusMsg({ text: "Syncing GitHub App installations...", tone: "info" });
    try {
      const res = await apiFetch<{
        synced_installations: Array<{ installation_id: number; account_login: string }>;
      }>("/github/installations/sync", { method: "POST" });
      if (res.synced_installations.length === 0) {
        setStatusMsg({
          text: "No GitHub App installations found for this GitHub account. Click 'Install GitHub App' to select repositories.",
          tone: "error",
        });
      } else {
        setStatusMsg({
          text: `Synced ${res.synced_installations.length} installation(s): ${res.synced_installations.map((i) => `@${i.account_login}`).join(", ")}.`,
          tone: "info",
        });
        await loadData(true);
      }
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Sync failed",
        tone: "error",
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleLoadAvailableRepos = async (instId: number) => {
    await loadAvailableRepos(instId);
  };

  const handleConnectRepo = async (repo: AvailableRepo) => {
    if (!selectedInstId) return;
    setConnectingId(repo.github_repo_id);
    try {
      await apiFetch<Repository>("/github/connect", {
        method: "POST",
        body: JSON.stringify({ ...repo, installation_id: selectedInstId }),
      });
      setStatusMsg({
        text: `Connected ${repo.full_name} and started AST + RAG indexing.`,
        tone: "info",
      });
      await loadData();
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to connect repository",
        tone: "error",
      });
    } finally {
      setConnectingId(null);
    }
  };

  const handleReindex = async (repoId: string) => {
    setTogglingId(repoId);
    try {
      await apiFetch(`/repositories/${repoId}/reindex`, { method: "POST" });
      setStatusMsg({ text: "Historical import & re-indexing queued.", tone: "info" });
      await loadData();
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to start historical import",
        tone: "error",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleStopImport = async (repoId: string) => {
    setTogglingId(repoId);
    try {
      const res = await apiFetch<{ message: string }>(`/repositories/${repoId}/stop-import`, {
        method: "POST",
      });
      setStatusMsg({ text: res.message, tone: "info" });
      await loadData();
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to stop import",
        tone: "error",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDisconnect = async (repoId: string) => {
    setDisconnectingId(repoId);
    try {
      await apiFetch(`/repositories/${repoId}`, { method: "DELETE" });
      setStatusMsg({ text: "Repository disconnected.", tone: "info" });
      await loadData();
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? err.message : "Failed to disconnect repository",
        tone: "error",
      });
    } finally {
      setDisconnectingId(null);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Connected Repositories</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Connect public or private GitHub repositories via GitHub App OAuth for automatic webhook &amp; AST intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleSyncInstallations}
            disabled={syncing}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 text-sm font-medium px-3.5 py-2 rounded-lg whitespace-nowrap tap-smooth"
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing..." : "Sync Installations"}
          </button>
          <button
            onClick={handleInstallGitHubApp}
            disabled={installing}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg whitespace-nowrap shadow-sm tap-smooth"
          >
            {installing ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <Plus className="h-4 w-4 shrink-0" />}
            Install GitHub App
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-start justify-between gap-3 text-sm px-4 py-3 rounded-lg border animate-slide-down break-words ${
            statusMsg.tone === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-indigo-50 border-indigo-200 text-indigo-800"
          }`}
        >
          <span>{statusMsg.text}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="p-0.5 rounded hover:bg-black/5 shrink-0 tap-smooth"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {installations.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">Add Repository from GitHub Installation</h2>
            <div className="flex flex-wrap items-center gap-2">
              {installations.map((inst) => (
                <button
                  key={inst.id}
                  onClick={() => handleLoadAvailableRepos(inst.installation_id)}
                  disabled={loadingAvail}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg border tap-smooth ${
                    selectedInstId === inst.installation_id
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  @{inst.account_login}
                </button>
              ))}
            </div>
          </div>

          {loadingAvail ? (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-3">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
              Loading available repositories...
            </div>
          ) : (
            (() => {
              const unconnectedRepos = availableRepos.filter(
                (ar) =>
                  !repos.some(
                    (r) =>
                      r.github_repo_id === ar.github_repo_id ||
                      r.full_name.toLowerCase() === ar.full_name.toLowerCase()
                  )
              );

              if (availableRepos.length > 0 && unconnectedRepos.length === 0) {
                return (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 animate-fade-in">
                    All repositories from this GitHub installation are already connected.
                  </p>
                );
              }

              if (unconnectedRepos.length === 0) {
                return null;
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1 animate-fade-in">
                  {unconnectedRepos.map((ar) => {
                    const isConnecting = connectingId === ar.github_repo_id;
                    return (
                      <div
                        key={ar.github_repo_id}
                        className="flex items-center justify-between gap-3 border border-slate-200 hover:border-slate-300 rounded-lg p-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">{ar.full_name}</div>
                          <div className="text-xs text-slate-500">
                            {ar.is_private ? "Private" : "Public"} • {ar.primary_language || "Code"}
                          </div>
                        </div>
                        <button
                          onClick={() => handleConnectRepo(ar)}
                          disabled={isConnecting}
                          className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white px-3 py-1.5 rounded-md shrink-0 tap-smooth"
                        >
                          {isConnecting && <Loader2 className="h-3 w-3 animate-spin" />}
                          {isConnecting ? "Connecting..." : "Connect"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          )}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Active Repositories</h2>
        {loading ? (
          <RepoCardsSkeleton count={2} />
        ) : repos.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500 animate-fade-in">
            No repositories connected yet. Install the GitHub App and sync installations above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-page-enter">
            {repos.map((repo) => (
              <div
                key={repo.id}
                className="bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 rounded-xl p-4 sm:p-5 shadow-sm transition-all duration-200 ease-out"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <GitBranch className="h-4 w-4 text-indigo-600 shrink-0" />
                      <span className="font-semibold text-slate-900 truncate">{repo.full_name}</span>
                      {repo.is_private ? (
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <Globe className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{repo.description}</p>
                    )}
                  </div>

                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize shrink-0 ${
                      repo.index_status === "paused"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : repo.index_status === "indexed"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : repo.index_status === "failed"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                    }`}
                  >
                    {repo.index_status === "paused" ? "Stopped" : repo.index_status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <div>
                    Branch: <span className="font-mono text-slate-700">{repo.default_branch}</span> •{" "}
                    {repo.total_files} files • {repo.total_symbols} AST symbols
                  </div>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const isImportOn = repo.index_status !== "paused" && repo.index_status !== "failed";
                      const isBusy = togglingId === repo.id;
                      return (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isImportOn}
                          disabled={isBusy}
                          onClick={() => (isImportOn ? handleStopImport(repo.id) : handleReindex(repo.id))}
                          className="inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 tap-smooth"
                          title={
                            isImportOn
                              ? "Click to stop historical import (future push commits continue)"
                              : "Click to start/resume historical import"
                          }
                        >
                          <span
                            className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                              isImportOn ? "text-emerald-700" : "text-slate-500"
                            }`}
                          >
                            {isBusy && <Loader2 className="h-3 w-3 animate-spin" />}
                            {isImportOn ? "Import ON" : "Import Stopped"}
                          </span>
                          <span
                            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                              isImportOn ? "bg-emerald-600" : "bg-slate-300"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                isImportOn ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })()}
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-500 hover:text-slate-800 p-1 rounded-md hover:bg-slate-100 tap-smooth"
                      title="Open on GitHub"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      onClick={() => handleDisconnect(repo.id)}
                      disabled={disconnectingId === repo.id}
                      className="text-rose-600 hover:text-rose-700 disabled:opacity-50 p-1 rounded-md hover:bg-rose-50 tap-smooth"
                      title="Disconnect"
                    >
                      {disconnectingId === repo.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
