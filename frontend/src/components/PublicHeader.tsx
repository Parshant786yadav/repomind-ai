"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, ShieldCheck, X } from "lucide-react";

const SOLUTION_LINKS = [
  {
    href: "/github-commit-analyzer",
    label: "GitHub Commit Analyzer",
    desc: "Real-time webhook commit intelligence",
  },
  {
    href: "/code-change-explainer",
    label: "AI Code Change Explainer",
    desc: "Plain-English diff & feature summaries",
  },
  {
    href: "/developer-activity-reports",
    label: "Developer Activity Reports",
    desc: "Automated daily & weekly team digests",
  },
  {
    href: "/repository-impact-analysis",
    label: "Code Impact & Risk Analysis",
    desc: "4-tier release risk & dependency alerts",
  },
  {
    href: "/codebase-intelligence",
    label: "AI Codebase Intelligence",
    desc: "Tree-sitter AST, Qdrant RAG & AI Chat",
  },
];

const NAV_LINKS = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/how-to-use", label: "How to Use" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSolutionsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!solutionsOpen && !mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSolutionsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [solutionsOpen, mobileMenuOpen]);

  const isSolutionActive = SOLUTION_LINKS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-base sm:text-lg shrink-0 tap-smooth hover:opacity-90">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <span>RepoMind AI</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm">
          <div
            className="relative"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={() => setSolutionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setSolutionsOpen((prev) => !prev)}
              aria-expanded={solutionsOpen}
              className={`inline-flex items-center gap-1 transition-colors tap-smooth ${
                isSolutionActive ? "text-white font-semibold" : "text-slate-300 hover:text-white"
              }`}
            >
              Solutions
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${
                  solutionsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`absolute left-0 top-full pt-2 w-80 origin-top-left transition-all duration-200 ease-out ${
                solutionsOpen
                  ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                  : "opacity-0 -translate-y-1.5 scale-95 pointer-events-none"
              }`}
            >
              <div className="bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl p-2 space-y-1">
                {SOLUTION_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-2.5 hover:bg-slate-800/80 transition-all duration-150 tap-smooth"
                  >
                    <div className="text-sm font-medium text-white">{item.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {NAV_LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`transition-colors tap-smooth ${
                  active ? "text-white font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/login" className="hidden sm:inline-block text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg transition-colors tap-smooth">
            Sign in
          </Link>
          <Link
            href="/login"
            className="text-xs sm:text-sm font-medium bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-indigo-500/20 whitespace-nowrap tap-smooth"
          >
            Get Started Free
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 transition-colors tap-smooth"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950/98 backdrop-blur-md px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto animate-slide-down">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-3 pt-1">
            Solutions
          </div>
          {SOLUTION_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors tap-smooth ${
                  active
                    ? "bg-indigo-600/20 text-white font-semibold"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-3 pt-3">
            Platform &amp; Resources
          </div>
          {[
            ...NAV_LINKS,
            { href: "/compare", label: "Comparisons" },
            { href: "/security", label: "Security" },
          ].map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors tap-smooth ${
                  active
                    ? "bg-indigo-600/20 text-white font-semibold"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-slate-800 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-center text-sm text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 px-4 py-2.5 rounded-lg transition-colors tap-smooth"
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
