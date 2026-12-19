import { FileCode2, GitCommitHorizontal } from "lucide-react";
import type { EvidenceCitation } from "@/lib/types";

export function EvidenceBadgeList({ citations }: { citations: EvidenceCitation[] }) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-slate-100">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
        Verified Evidence References
      </div>
      <div className="space-y-1.5">
        {citations.map((cit, idx) => (
          <div
            key={`${cit.file_path}-${idx}`}
            className="flex items-start gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md px-2.5 py-2"
          >
            <FileCode2 className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-700">
                <span className="font-semibold break-all">{cit.file_path}</span>
                {cit.line_start != null && (
                  <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                    L{cit.line_start}
                    {cit.line_end && cit.line_end !== cit.line_start ? `–L${cit.line_end}` : ""}
                  </span>
                )}
                {cit.commit_sha && (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <GitCommitHorizontal className="h-3 w-3" />
                    {cit.commit_sha.slice(0, 7)}
                  </span>
                )}
              </div>
              {cit.snippet_summary && (
                <p className="text-slate-600 mt-0.5">{cit.snippet_summary}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
