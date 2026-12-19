export function DashboardWorkspaceSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar skeleton */}
      <aside className="hidden lg:flex lg:flex-col w-64 h-screen bg-slate-950 border-r border-slate-800 p-5 gap-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-800 animate-pulse" />
          <div className="space-y-1.5 flex-1">
            <div className="h-3.5 w-24 rounded bg-slate-800 animate-pulse" />
            <div className="h-2.5 w-32 rounded bg-slate-900 animate-pulse" />
          </div>
        </div>
        <div className="space-y-2.5 pt-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-9 rounded-lg bg-slate-900 animate-pulse" />
          ))}
        </div>
      </aside>

      {/* Main skeleton */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-56 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-80 max-w-full rounded-md skeleton-shimmer" />
          </div>
          <div className="h-10 w-40 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-14 w-full rounded-xl skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl skeleton-shimmer" />
          ))}
        </div>
        <div className="h-64 w-full rounded-2xl skeleton-shimmer" />
      </div>
    </div>
  );
}

export function ExecutiveSummarySkeleton() {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
            <div className="h-6 w-28 rounded-full skeleton-shimmer" />
            <div className="h-6 w-24 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-6 w-24 rounded-full skeleton-shimmer" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full rounded skeleton-shimmer" />
          <div className="h-4 w-11/12 rounded skeleton-shimmer" />
          <div className="h-4 w-2/3 rounded skeleton-shimmer" />
        </div>
        <div className="h-20 w-full rounded-xl skeleton-shimmer" />
      </div>
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full skeleton-shimmer" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 rounded skeleton-shimmer" />
            <div className="h-3 w-20 rounded skeleton-shimmer" />
          </div>
        </div>
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-3/4 rounded skeleton-shimmer" />
      </div>
    </div>
  );
}

export function CommitListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full skeleton-shimmer shrink-0" />
              <div className="space-y-2">
                <div className="h-4 w-36 rounded skeleton-shimmer" />
                <div className="h-3 w-56 max-w-[60vw] rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full skeleton-shimmer" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-4 w-5/6 rounded skeleton-shimmer" />
          </div>
          <div className="h-16 w-full rounded-xl skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

export function DeveloperCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full skeleton-shimmer" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 rounded skeleton-shimmer" />
                <div className="h-3 w-20 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="space-y-1.5 flex flex-col items-end">
              <div className="h-4 w-20 rounded skeleton-shimmer" />
              <div className="h-3 w-16 rounded skeleton-shimmer" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-md skeleton-shimmer" />
            <div className="h-6 w-24 rounded-md skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RepoCardsSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-48 rounded skeleton-shimmer" />
            <div className="h-6 w-16 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-3 w-64 max-w-full rounded skeleton-shimmer" />
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="h-3 w-40 rounded skeleton-shimmer" />
            <div className="h-5 w-24 rounded-full skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportsSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex gap-2">
            <div className="h-5 w-16 rounded skeleton-shimmer" />
            <div className="h-5 w-36 rounded skeleton-shimmer" />
          </div>
          <div className="h-6 w-72 max-w-full rounded skeleton-shimmer" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-4 w-4/5 rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
