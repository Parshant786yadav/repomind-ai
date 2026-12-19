import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Webhook,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How RepoMind AI Works: GitHub AI Architecture, AST & RAG",
  description:
    "Discover how RepoMind AI connects to GitHub via OAuth and webhooks, parses code with Tree-sitter AST, indexes into Qdrant RAG, and explains commits with LangGraph.",
  path: "/how-it-works",
  keywords: [
    "how GitHub AI works",
    "GitHub repository analyzer architecture",
    "Tree-sitter AST RAG",
    "LangGraph commit analysis",
    "GitHub webhook AI",
  ],
  image: "/images/repomind-architecture-pipeline.png",
  imageAlt: "RepoMind AI 4-stage technical pipeline from GitHub webhooks to LangGraph intelligence",
});

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Secure GitHub App OAuth & Scoped Access",
    icon: Lock,
    description:
      "You authorize RepoMind AI using an official GitHub App. Unlike risky Personal Access Tokens, you choose exact repositories (public or private). Our backend exchanges an RS256 App JWT for short-lived 1-hour installation tokens.",
    highlights: [
      "Read-only repository permissions",
      "Encrypted token storage at rest (Fernet)",
      "Revoke access anytime in GitHub settings",
    ],
  },
  {
    step: "02",
    title: "Real-Time Webhook Detection & 15-Day Smart Sync",
    icon: Webhook,
    description:
      "When you connect a repository, RepoMind AI imports only the last 15 days of commits to save LLM tokens. Going forward, every developer push triggers an HMAC-SHA256 verified GitHub Webhook that queues background processing in Celery.",
    highlights: [
      "Idempotent delivery tracking (no duplicate analysis)",
      "Stop/Resume historical import toggle anytime",
      "Instant analysis on every future push",
    ],
  },
  {
    step: "03",
    title: "Tree-sitter AST Parsing & Qdrant Vector RAG",
    icon: FileCode2,
    description:
      "Instead of blindly reading isolated diff lines, RepoMind AI parses Python, TypeScript, JavaScript, and Go with Tree-sitter into functions, classes, line spans, and import dependencies, and stores them in Qdrant filtered strictly by your organization_id.",
    highlights: [
      "Understands callers and cross-file dependencies",
      "Incremental re-indexing on modified files",
      "Strict multi-tenant vector isolation",
    ],
  },
  {
    step: "04",
    title: "LangGraph AI Orchestration & Langfuse Verification",
    icon: Cpu,
    description:
      "Our LangGraph workflow combines the commit diff, verified developer identity, and Qdrant code context to generate plain-English summaries, features added, bugs fixed, risk level, and exact file/line citations, scoring grounding quality in Langfuse.",
    highlights: [
      "Supports OpenAI, Google Gemini, and Groq LLMs",
      "Automated citation grounding checks",
      "Synthesized daily & weekly executive digests",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <JsonLd
        data={buildArticleJsonLd({
          type: "TechArticle",
          title: "How RepoMind AI Works: GitHub App, Tree-sitter AST, Qdrant RAG & LangGraph",
          description:
            "End-to-end architecture explanation of RepoMind AI's GitHub commit ingestion and plain-English synthesis pipeline.",
          path: "/how-it-works",
          publishedAt: "2026-12-01",
          modifiedAt: "2026-12-19",
          author: "RepoMind AI Engineering Team",
          category: "Architecture",
          image: "/images/repomind-architecture-pipeline.png",
        })}
      />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        <Breadcrumbs items={[{ name: "How It Works", path: "/how-it-works" }]} theme="dark" />

        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-950/70 border border-indigo-800/60 text-indigo-300 text-xs font-medium px-3 py-1.5 rounded-full">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Under the Hood
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            How RepoMind AI Turns Code Into Plain-English Clarity
          </h1>
          <p className="text-slate-300 text-base md:text-lg">
            A production-grade pipeline combining GitHub Apps, Tree-sitter AST parsing, Qdrant vector search, and LangGraph AI orchestration, built for non-technical leaders.
          </p>
        </div>

        <figure className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <Image
            src="/images/repomind-architecture-pipeline.png"
            alt="RepoMind AI technical architecture pipeline from GitHub App webhooks to AST parsing, Qdrant RAG, and LangGraph verification"
            width={1280}
            height={620}
            priority
            className="w-full h-auto rounded-xl"
          />
        </figure>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PIPELINE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-slate-500 font-semibold">
                    STEP {item.step}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-white">{item.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
                <ul className="space-y-1.5 pt-2 border-t border-slate-800 text-xs text-slate-400">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            What Managers See in the Dashboard
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <GitBranch className="h-5 w-5 text-indigo-400" aria-hidden="true" />
              <h3 className="font-semibold text-white">Executive Overview &amp; Charts</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Combined project summaries, developer work comparison charts, and clickable KPIs filtered by Today, Yesterday, All, or custom date ranges.
              </p>
              <Link href="/developer-activity-reports" className="text-xs text-indigo-400 hover:underline inline-block">
                Explore Activity Reports →
              </Link>
            </div>
            <div className="space-y-2">
              <Database className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <h3 className="font-semibold text-white">Verified Commit Insights</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Filter by committer, repository, or risk level. Every explanation highlights What Was Done, Business Impact, and expandable file/line evidence.
              </p>
              <Link href="/github-commit-analyzer" className="text-xs text-emerald-400 hover:underline inline-block">
                Explore Commit Analyzer →
              </Link>
            </div>
            <div className="space-y-2">
              <MessageSquare className="h-5 w-5 text-sky-400" aria-hidden="true" />
              <h3 className="font-semibold text-white">AI Chat &amp; Activity Reports</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Ask questions about project history in natural language or generate daily and weekly executive reports in one click.
              </p>
              <Link href="/codebase-intelligence" className="text-xs text-sky-400 hover:underline inline-block">
                Explore Codebase Intelligence →
              </Link>
            </div>
          </div>
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Ready to see the exact setup steps?</h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/how-to-use"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              View Step-by-Step Guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-6 py-3 rounded-xl transition-colors"
            >
              Read Technical Docs
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
