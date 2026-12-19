"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  Sparkles,
  Users,
  MessageSquare,
  FileBarChart,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  BookOpen,
  HelpCircle,
  Newspaper,
  Mail,
  ChevronDown,
} from "lucide-react";
import { clearAuthToken } from "@/lib/api";
import type { User } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/commits", label: "Commit Insights", icon: Sparkles },
  { href: "/dashboard/developers", label: "Developer Activity", icon: Users },
  { href: "/dashboard/repositories", label: "Repositories", icon: GitBranch },
  { href: "/dashboard/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/dashboard/reports", label: "Reports", icon: FileBarChart },
];

function SidebarContent({
  user,
  pathname,
  onNavigate,
  onLogout,
  onClose,
}: {
  user: User | null;
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
  onClose?: () => void;
}) {
  const [resourcesOpen, setResourcesOpen] = useState(false);

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 min-w-0 hover:opacity-90 tap-smooth">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-white tracking-tight truncate">RepoMind AI</div>
            <div className="text-xs text-slate-400 truncate">Executive Intelligence</div>
          </div>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 tap-smooth"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {user && user.organizations.length > 0 && (
        <div className="px-4 py-3 border-b border-slate-800">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1">
            Workspace
          </div>
          <div className="text-sm font-medium text-white truncate">
            {user.organizations[0].name}
          </div>
        </div>
      )}

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium tap-smooth ${
                active
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-900/40"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setResourcesOpen((prev) => !prev)}
            aria-expanded={resourcesOpen}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-400 hover:bg-slate-900 hover:text-white tap-smooth"
          >
            <span>Guides &amp; Resources</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out ${
                resourcesOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="accordion-grid" data-open={resourcesOpen}>
            <div className="accordion-inner">
              <div className="mt-1 space-y-1">
                <Link
                  href="/how-it-works"
                  onClick={onNavigate}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white tap-smooth"
                >
                  <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                  How It Works
                </Link>
                <Link
                  href="/how-to-use"
                  onClick={onNavigate}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white tap-smooth"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  How to Use
                </Link>
                <Link
                  href="/blog"
                  onClick={onNavigate}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white tap-smooth"
                >
                  <Newspaper className="h-3.5 w-3.5 shrink-0" />
                  Blog
                </Link>
                <Link
                  href="/contact"
                  onClick={onNavigate}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white tap-smooth"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  About &amp; Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-3">
        {user && (
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-semibold text-indigo-300 shrink-0">
              {user.full_name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">{user.full_name}</div>
              <div className="text-xs text-slate-400 truncate">{user.email}</div>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900 tap-smooth"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ user }: { user: User | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    clearAuthToken();
    router.push("/login");
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-slate-950 text-white border-b border-slate-800 px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 tap-smooth"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard" className="flex items-center gap-2 min-w-0 tap-smooth">
            <div className="h-7 w-7 rounded-md bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-semibold text-sm tracking-tight truncate">RepoMind AI</span>
          </Link>
        </div>

        {user && (
          <div className="flex items-center gap-2 min-w-0">
            {user.organizations.length > 0 && (
              <span className="hidden sm:inline-block text-xs text-slate-400 truncate max-w-[140px]">
                {user.organizations[0].name}
              </span>
            )}
            <div
              className="h-7 w-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[11px] font-semibold text-indigo-300 shrink-0"
              title={user.full_name}
            >
              {user.full_name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-slate-800 shadow-2xl animate-slide-in-left">
            <SidebarContent
              user={user}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 sticky top-0 h-screen border-r border-slate-800 shrink-0">
        <SidebarContent user={user} pathname={pathname} onLogout={handleLogout} />
      </aside>
    </>
  );
}
