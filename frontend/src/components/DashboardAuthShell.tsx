"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { DashboardWorkspaceSkeleton } from "@/components/Skeletons";
import { apiFetch, getAuthToken, getCachedUser, setCachedUser, setSelectedOrgId } from "@/lib/api";
import type { User } from "@/lib/types";

export function DashboardAuthShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    // Hydrate instantly from sessionStorage cache to avoid auth waterfall
    const cached = getCachedUser<User>();
    if (cached) {
      setUser(cached);
      if (cached.organizations.length > 0) {
        setSelectedOrgId(cached.organizations[0].id);
      }
      setReady(true);
    }

    apiFetch<User>("/auth/me")
      .then((u) => {
        setUser(u);
        setCachedUser(u);
        if (u.organizations.length > 0) {
          setSelectedOrgId(u.organizations[0].id);
        }
        setReady(true);
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  if (!ready) {
    return <DashboardWorkspaceSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <Sidebar user={user} />
      <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</main>
    </div>
  );
}
