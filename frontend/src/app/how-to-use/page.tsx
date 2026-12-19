import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  GitBranch,
  MessageSquare,
  MousePointerClick,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildHowToJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How to Use RepoMind AI: 5-Step Setup & Visual Guide",
  description:
    "Follow our 5-step visual guide to sign in with GitHub OAuth, install the RepoMind GitHub App, control 15-day imports, inspect commit insights, and ask AI Chat.",
  path: "/how-to-use",
  keywords: [
    "how to use RepoMind AI",
    "connect GitHub repo to AI",
    "GitHub commit analyzer tutorial",
    "GitHub repository analyzer guide",
  ],
});

const HOW_TO_STEPS = [
  {
    name: "Sign In or Create Your Workspace",
    text: "Visit /login and click Continue with GitHub or register with your work email and organization name. Each organization workspace is strictly isolated.",
  },
  {
    name: "Install the GitHub App & Select Repositories",
    text: "Open Repositories in the sidebar, click Install GitHub App, authorize specific public or private repositories, and click Connect.",
  },
  {
    name: "Control Imports & Save LLM Tokens",
    text: "RepoMind AI imports only the last 15 days of commits by default. Use the Import ON / Import Stopped toggle anytime while live push webhooks continue automatically.",
  },
  {
    name: "Review Overview, Charts & Committer Insights",
    text: "Open Executive Overview for team summaries and Developer Work Comparison charts, or filter Commit Insights by committer, repository, risk level, and date range.",
  },
  {
    name: "Ask Executive AI Chat & Generate Reports",
    text: "Use AI Chat to ask natural-language questions about project history with file/line citations, or generate Daily and Weekly digests in Reports.",
  },
];

export default function HowToUsePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildHowToJsonLd({
          name: "How to Set Up and Use RepoMind AI in 5 Steps",
          description:
            "Step-by-step walkthrough to connect GitHub repositories and generate plain-English commit explanations and reports.",
          path: "/how-to-use",
          steps: HOW_TO_STEPS,
        })}
      />
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "How to Use", path: "/how-to-use" }]} />

        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
            Visual Walkthrough
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900">
            How to Use RepoMind AI in 5 Simple Steps
          </h1>
          <p className="text-slate-600 text-base">
            Go from zero to plain-English engineering intelligence in under 3 minutes, no coding required.
          </p>
        </div>

        {/* Step 1 */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 1</span>
            <h2 className="text-2xl font-bold text-slate-900">Sign In or Create Your Workspace</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Visit the Login page and click <strong>Continue with GitHub</strong> (recommended) or create an account with your work email and organization name.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 pt-2">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Each workspace has strict multi-tenant data isolation.</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> No credit card required to start.</li>
            </ul>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Screen Preview: /login</div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="font-bold text-slate-900 text-sm">RepoMind AI</div>
              <div className="w-full bg-slate-900 text-white text-xs font-medium py-2.5 px-4 rounded-lg text-center ring-2 ring-indigo-500 ring-offset-2">
                Click: Continue with GitHub
              </div>
              <div className="text-center text-[11px] text-slate-500">or sign up with email &amp; workspace name</div>
            </div>
          </div>
        </section>

        {/* Step 2 */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 2</span>
            <h2 className="text-2xl font-bold text-slate-900">Install the GitHub App &amp; Select Repos</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              In the left sidebar, open <strong>Repositories</strong> and click <strong>+ Install GitHub App</strong>. GitHub will ask which public or private repositories you want RepoMind AI to access. Select them and click <strong>Install</strong>.
            </p>
            <p className="text-xs text-slate-500">
              Then click your GitHub account button (e.g. <code>@your-account</code>) and click <strong>Connect</strong> next to any repository.
            </p>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Screen Preview: /dashboard/repositories</div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">Connected Repositories</span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 border border-slate-300 text-[11px] px-2 py-1 rounded bg-white">
                    <RefreshCw className="h-3 w-3" aria-hidden="true" /> Sync Installations
                  </span>
                  <span className="inline-flex items-center gap-1 bg-indigo-600 text-white text-[11px] px-2.5 py-1 rounded ring-2 ring-amber-400">
                    <Plus className="h-3 w-3" aria-hidden="true" /> 1. Install GitHub App
                  </span>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Add Repository from Installation</span>
                <span className="bg-indigo-600 text-white text-[11px] px-2.5 py-1 rounded">2. Click @Account</span>
              </div>
              <div className="border border-slate-200 rounded-lg p-2.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium"><GitBranch className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> acme/web-app</span>
                <span className="bg-slate-900 text-white text-[11px] px-2.5 py-1 rounded">3. Connect</span>
              </div>
            </div>
          </div>
        </section>

        {/* Step 3 */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 3</span>
            <h2 className="text-2xl font-bold text-slate-900">Control Imports &amp; Save Tokens</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              RepoMind AI automatically imports only the <strong>last 15 days</strong> of commits (saving tokens) and indexes your codebase. On each repository card, use the <strong>Import ON / Import Stopped</strong> toggle anytime to pause or resume historical importing, future GitHub pushes always continue automatically!
            </p>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Repository Card Toggle</div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-slate-900">acme/web-app</span>
                <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Indexed
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>19 files • 427 AST symbols</span>
                <div className="inline-flex items-center gap-2">
                  <span className="text-emerald-700 font-semibold">Import ON</span>
                  <span className="inline-flex h-5 w-9 rounded-full bg-emerald-600 p-0.5 justify-end">
                    <span className="h-4 w-4 rounded-full bg-white shadow" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Step 4 */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 4</span>
            <h2 className="text-2xl font-bold text-slate-900">Review Overview, Charts &amp; Committer Insights</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Open <strong>Overview</strong> to see your combined team summary, developer work comparison bar chart, and per-developer contributions, auto-filtered to <strong>Today</strong> (or switch to <strong>All</strong> or <strong>From–To</strong> dates). Click any KPI card for a quick popup, or visit <strong>Commit Insights</strong> to filter by committer name!
            </p>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Screen Preview: /dashboard</div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="px-2 py-1 rounded border border-slate-200">All</span>
                <span className="px-2 py-1 rounded bg-indigo-600 text-white font-semibold">Today</span>
                <span className="px-2 py-1 rounded border border-slate-200">From → To</span>
              </div>
              <div className="flex items-end gap-3 h-20 pt-2 border-b border-slate-200 px-3">
                <div className="flex-1 bg-indigo-600 rounded-t-md h-16" title="Top Contributor" />
                <div className="flex-1 bg-sky-400 rounded-t-md h-10" />
                <div className="flex-1 bg-sky-300 rounded-t-md h-6" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span className="flex items-center gap-1 font-medium"><BarChart3 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> Work Comparison</span>
                <span className="flex items-center gap-1 text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verified Authors</span>
              </div>
            </div>
          </div>
        </section>

        {/* Step 5 */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Step 5</span>
            <h2 className="text-2xl font-bold text-slate-900">Ask Executive AI Chat &amp; Generate Reports</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Open <strong>AI Chat</strong> to ask questions like <em>&ldquo;What bugs were fixed this week?&rdquo;</em> and get formatted, plain-English answers with exact file and line citations. Visit <strong>Reports</strong> to generate Daily or Weekly executive summaries in one click.
            </p>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-[11px] font-semibold uppercase text-slate-500">Screen Preview: /dashboard/chat</div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2.5 text-xs">
              <div className="flex justify-end">
                <span className="bg-indigo-600 text-white px-3 py-1.5 rounded-xl">Explain recent commit</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                <div className="font-semibold text-slate-900 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> Clean Plain-English Answer
                </div>
                <div className="text-slate-600 flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" aria-hidden="true" /> Backed by verified file &amp; line citations
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors"
          >
            Start Using RepoMind AI Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-medium px-6 py-3.5 rounded-xl transition-colors"
          >
            Read Technical Docs
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
