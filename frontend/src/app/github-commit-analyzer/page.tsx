import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  GitBranch,
  GitCommitHorizontal,
  Lock,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "GitHub Commit Analyzer: Plain-English Push & Diff Intelligence",
  description:
    "Analyze every GitHub commit automatically with RepoMind AI. Turn push webhooks and code diffs into plain-English summaries, capabilities, and line-level evidence.",
  path: "/github-commit-analyzer",
  keywords: [
    "GitHub commit analyzer",
    "AI GitHub commit analyzer",
    "GitHub commit summarizer",
    "GitHub push webhook analyzer",
    "automatic commit summary",
  ],
  image: "/images/repomind-commit-analysis.png",
  imageAlt: "RepoMind AI GitHub Commit Analyzer card displaying plain-English summary and verified file citations",
});

const FAQS = [
  {
    question: "How quickly are new GitHub commits analyzed after a push?",
    answer:
      "Each git push fires a GitHub webhook to RepoMind AI. After verifying the X-Hub-Signature-256 HMAC header and checking X-GitHub-Delivery idempotency, Celery workers parse modified files and run the LangGraph commit analyzer automatically.",
  },
  {
    question: "What happens when I connect an older repository with thousands of commits?",
    answer:
      "RepoMind AI caps the initial historical import to the last 15 days of commits while indexing the current codebase into Qdrant. You can pause or resume historical importing anytime via the Import ON / Import Stopped toggle without affecting live future pushes.",
  },
  {
    question: "How does RepoMind AI verify who authored each commit?",
    answer:
      "Commit ingestion stores GitHub author login, display metadata, and commit signature verification status (verified_signature) directly from GitHub API commit payloads.",
  },
];

export default function GitHubCommitAnalyzerPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: "RepoMind AI GitHub Commit Analyzer",
          url: `${SITE_URL}/github-commit-analyzer`,
          screenshot: `${SITE_URL}/images/repomind-commit-analysis.png`,
          description:
            "Automated GitHub commit analyzer that processes push webhooks and explains every code change in plain English with file and line evidence.",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        <Breadcrumbs items={[{ name: "GitHub Commit Analyzer", path: "/github-commit-analyzer" }]} theme="dark" />

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 bg-indigo-950/70 border border-indigo-800/60 text-indigo-300 text-xs font-medium px-3 py-1.5 rounded-full">
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Real-Time Push Intelligence
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              GitHub Commit Analyzer Built for Clarity, Not Raw Diffs
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              Raw commit messages like &ldquo;fix race condition&rdquo; or &ldquo;wip cleanup&rdquo; leave managers guessing. RepoMind AI listens to verified GitHub push webhooks, combines diffs with surrounding AST context, and produces structured plain-English commit briefings backed by file and line citations.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Analyze Your Commits Free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/how-to-use"
                className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-5 py-3 rounded-xl transition-colors"
              >
                See 5-Step Setup
              </Link>
            </div>
          </div>

          <figure className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
            <Image
              src="/images/repomind-commit-analysis.png"
              alt="RepoMind AI Commit Insights card showing plain-English summary, business impact, risk level, and verified file citations"
              width={1200}
              height={740}
              priority
              className="w-full h-auto rounded-xl"
            />
          </figure>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
            <Webhook className="h-6 w-6 text-indigo-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Idempotent Push Webhooks</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every GitHub push payload is validated with HMAC-SHA256 (`X-Hub-Signature-256`) and deduplicated by `X-GitHub-Delivery` so retries never waste compute or create duplicate summaries.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
            <Clock className="h-6 w-6 text-emerald-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Smart 15-Day Sync Control</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Initial repository connection imports only the past 15 days of commits, avoiding token waste on legacy history, with an instant Import ON / Stopped control on every repository card.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
            <BadgeCheck className="h-6 w-6 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Verified Author &amp; Evidence</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Displays verified GitHub signature badges, lines added/removed, functional focus area labels, and expandable file/line evidence citations checked against the commit diff.
            </p>
          </div>
        </section>

        <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-2xl font-bold text-white">What Every Analyzed Commit Card Delivers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-rose-400">Raw GitHub Commit Log</div>
              <p className="font-mono text-xs text-slate-300 bg-slate-900 p-3 rounded-lg">
                commit 8f31c2a: &ldquo;handle webhook retry edge case + tests&rdquo; (4 files, +94 -18)
              </p>
              <p className="text-slate-400 text-xs">
                Leaves non-technical managers wondering: Which feature is this? Does it impact customers? Should QA test checkout?
              </p>
            </div>
            <div className="bg-slate-950 border border-indigo-800/50 rounded-xl p-5 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">RepoMind AI Output</div>
              <ul className="space-y-2 text-slate-300 text-xs">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span><strong>What Was Done:</strong> Added idempotency checks to Stripe webhook processing so retried deliveries do not duplicate customer charges.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span><strong>Risk &amp; Focus:</strong> Medium Risk • Payment Checkout • Verified author signature.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span><strong>Evidence:</strong> `billing/webhooks.py` (L42–L79) &amp; `tests/test_billing.py` (L14–L58).</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
                <summary className="cursor-pointer font-semibold text-white text-sm sm:text-base">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="border-t border-slate-800 pt-8 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4">
            <Link href="/code-change-explainer" className="text-indigo-400 hover:underline inline-flex items-center gap-1">
              Next: AI Code Change Explainer <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link href="/repository-impact-analysis" className="text-slate-300 hover:text-white inline-flex items-center gap-1">
              Code Impact Analysis
            </Link>
            <Link href="/security" className="text-slate-300 hover:text-white inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Security Model
            </Link>
          </div>
          <Link href="/docs" className="text-slate-300 hover:text-white inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Read Technical Docs
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
