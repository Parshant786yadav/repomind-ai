import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  FileText,
  GitBranch,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { HomeProductDemo } from "@/components/HomeProductDemo";
import { JsonLd } from "@/components/JsonLd";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: "RepoMind AI: AI GitHub Commit Analyzer & Repository Intelligence",
  },
  description:
    "RepoMind AI is an AI GitHub commit analyzer that explains commits, code changes, developer contributions, and release risks in plain business English with file and line evidence.",
  path: "/",
  keywords: [
    "AI GitHub commit analyzer",
    "GitHub repository analyzer",
    "AI code change explanation",
    "GitHub commit summarizer",
    "AI codebase understanding",
    "developer activity reporting tool",
    "AI software development reporting",
    "GitHub code impact analysis",
  ],
});

const CORE_SOLUTIONS = [
  {
    href: "/github-commit-analyzer",
    title: "AI GitHub Commit Analyzer",
    badge: "Real-Time Webhooks",
    icon: GitBranch,
    color: "text-indigo-400",
    description:
      "Automatically analyzes every GitHub push event via HMAC-verified webhooks and a token-saving 15-day initial sync window.",
    linkLabel: "Explore GitHub Commit Analyzer",
  },
  {
    href: "/code-change-explainer",
    title: "AI Code Change Explainer",
    badge: "Plain Business English",
    icon: FileText,
    color: "text-emerald-400",
    description:
      "Translates cryptic diffs into structured plain-English summaries: What Was Done, Business Impact, New Capabilities, and Bugs Fixed.",
    linkLabel: "Explore Code Change Explainer",
  },
  {
    href: "/developer-activity-reports",
    title: "Developer Activity Reports",
    badge: "Daily & Weekly Digests",
    icon: BarChart3,
    color: "text-amber-400",
    description:
      "Verified GitHub author attribution, focus area breakdowns, contributor charts, and automated executive digests without surveillance.",
    linkLabel: "Explore Developer Reporting",
  },
  {
    href: "/repository-impact-analysis",
    title: "Code Impact & Risk Analysis",
    badge: "4-Tier Risk Scoring",
    icon: AlertTriangle,
    color: "text-orange-400",
    description:
      "Flags low, medium, high, and critical changes across auth, payments, and schemas so teams prioritize QA before release.",
    linkLabel: "Explore Code Impact Analysis",
  },
  {
    href: "/codebase-intelligence",
    title: "AI Codebase Intelligence",
    badge: "AST + Qdrant RAG + Chat",
    icon: MessageSquare,
    color: "text-sky-400",
    description:
      "Parses Python, TypeScript, JavaScript, and Go with Tree-sitter AST and lets leaders query project history via Executive AI Chat.",
    linkLabel: "Explore Codebase Intelligence",
  },
];

const HOME_FAQS = [
  {
    question: "How does RepoMind AI explain GitHub commits without hallucinating?",
    answer:
      "RepoMind AI does not rely on commit titles alone. It parses your repository into semantic functions, classes, and import dependencies using Tree-sitter AST, indexes them in Qdrant with organization_id isolation, and validates AI-generated file_path citations against actual commit files and RAG context using Langfuse grounding checks.",
  },
  {
    question: "Is it safe to connect private GitHub repositories?",
    answer:
      "Yes. RepoMind AI connects through a scoped GitHub App rather than broad Personal Access Tokens. You choose the exact public or private repositories to share. OAuth tokens are encrypted at rest with Fernet, installation tokens expire every hour, incoming webhooks are verified via HMAC-SHA256, and database plus vector queries enforce strict organization_id tenant isolation.",
  },
  {
    question: "Which programming languages and LLM providers are supported?",
    answer:
      "Tree-sitter AST symbol parsing supports Python (.py), TypeScript (.ts, .tsx), JavaScript (.js, .jsx), and Go (.go). For synthesis and embeddings, the platform supports OpenAI, Google Gemini, and Groq models.",
  },
  {
    question: "How does RepoMind AI avoid wasting AI tokens on years of old commit history?",
    answer:
      "When you connect a repository, RepoMind AI imports only the last 15 days of commits by default while indexing current source files into Qdrant. You can pause or resume historical importing anytime via the Import ON / Stopped toggle while future push webhooks continue automatically.",
  },
  {
    question: "How is developer activity measured without micromanagement?",
    answer:
      "RepoMind AI tracks verified GitHub commit attribution, signature status, code changes, and functional focus areas (such as Checkout Reliability or Auth Security). It translates engineering output into capabilities delivered rather than invasive screen tracking or keystroke monitoring.",
  },
  {
    question: "Does RepoMind AI replace pull request reviews for engineers?",
    answer:
      "No. Engineers still review line-by-line PR diffs in GitHub. RepoMind AI solves the visibility gap for non-technical founders, CEOs, and product managers who need clear daily progress, risk alerts, and evidence-backed answers without interrupting developers.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <JsonLd data={buildSoftwareApplicationJsonLd()} />
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />
      <PublicHeader />

      <main className="flex-1 w-full">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-14 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-indigo-950/70 border border-indigo-800/60 text-indigo-300 text-xs font-medium px-3.5 py-1.5 rounded-full mb-5">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>GitHub Repository Intelligence for Leaders &amp; Teams</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight max-w-4xl">
            Understand Every GitHub Change Without Reading Code
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            RepoMind AI turns GitHub commits into simple explanations, developer activity updates, and business impact insights.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-indigo-900/30 tap-smooth"
            >
              Launch Dashboard Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/how-to-use"
              className="inline-flex items-center justify-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-6 py-3 rounded-xl tap-smooth"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              5-Step Setup Guide
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/70 hover:border-slate-600 text-slate-300 font-medium px-5 py-3 rounded-xl tap-smooth"
            >
              Technical Docs
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Read-only GitHub App OAuth
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              Organization-isolated Qdrant RAG
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              OpenAI, Gemini &amp; Groq support
            </span>
          </div>

          {/* Interactive Product Preview */}
          <div className="mt-12 w-full">
            <HomeProductDemo />
          </div>
        </section>

        {/* Visual Product Screenshots (LCP-safe with explicit dimensions) */}
        <section className="border-t border-slate-900 bg-slate-900/30 py-14 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Inside the RepoMind AI Platform
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Built directly around the workflows non-technical leaders use every day: executive overviews, plain-English commit cards, verified contributor charts, AI chat, and automated reports.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <figure className="bg-slate-900 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-3 sm:p-4 space-y-3 transition-all duration-300 ease-out">
                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <Image
                    src="/images/repomind-dashboard-overview.png"
                    alt="RepoMind AI Executive Overview dashboard showing connected repositories, analyzed commits, developer work comparison bar chart, and combined engineering summary"
                    width={1280}
                    height={760}
                    priority
                    className="w-full h-auto"
                  />
                </div>
                <figcaption className="text-xs text-slate-400 px-1">
                  <strong className="text-slate-200">Executive Overview:</strong> Date-filtered KPIs, contributor comparison chart, and combined business summary.
                </figcaption>
              </figure>

              <figure className="bg-slate-900 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-3 sm:p-4 space-y-3 transition-all duration-300 ease-out">
                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <Image
                    src="/images/repomind-commit-analysis.png"
                    alt="RepoMind AI commit insight card translating a GitHub commit into plain English with business impact, risk level badge, and verified file and line citations"
                    width={1200}
                    height={740}
                    loading="lazy"
                    className="w-full h-auto"
                  />
                </div>
                <figcaption className="text-xs text-slate-400 px-1">
                  <strong className="text-slate-200">Commit Insights:</strong> Plain-English summary, risk classification, and expandable file/line evidence.
                </figcaption>
              </figure>
            </div>

            <figure className="bg-slate-900 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-3 sm:p-4 space-y-3 transition-all duration-300 ease-out">
              <div className="overflow-hidden rounded-xl border border-slate-800">
                <Image
                  src="/images/repomind-ai-chat-reports.png"
                  alt="RepoMind AI Executive AI Chat answering codebase questions with file citations alongside an automated weekly executive engineering report"
                  width={1200}
                  height={740}
                  loading="lazy"
                  className="w-full h-auto"
                />
              </div>
              <figcaption className="text-xs text-slate-400 px-1">
                <strong className="text-slate-200">AI Chat &amp; Automated Reports:</strong> Ask natural-language questions about repository history or generate daily and weekly digests in one click.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Core Capabilities & Solution Pillar Links */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Dedicated Intelligence for Every Engineering Visibility Problem
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Explore how each module in RepoMind AI works from GitHub push ingestion to evidence-verified reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <div
                  key={sol.href}
                  className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-indigo-500/40 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-950/50 transition-all duration-300 ease-out"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Icon className={`h-6 w-6 ${sol.color}`} aria-hidden="true" />
                      <span className="text-[11px] font-medium bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full">
                        {sol.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{sol.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{sol.description}</p>
                  </div>
                  <Link
                    href={sol.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    {sol.linkLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}

            <div className="bg-indigo-950/40 border border-indigo-800/50 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <ShieldCheck className="h-6 w-6 text-indigo-400" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-white">Security &amp; Architecture</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Review our multi-tenant isolation model, Fernet token encryption, Langfuse evaluation checks, and honest platform comparisons.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-medium">
                <Link href="/security" className="text-indigo-300 hover:text-white underline underline-offset-4">
                  Security Model
                </Link>
                <Link href="/case-studies" className="text-indigo-300 hover:text-white underline underline-offset-4">
                  Case Studies
                </Link>
                <Link href="/compare" className="text-indigo-300 hover:text-white underline underline-offset-4">
                  Comparisons
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="border-t border-slate-900 bg-slate-900/30 py-14 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  How RepoMind AI Turns Commits Into Clarity
                </h2>
                <p className="text-sm sm:text-base text-slate-300">
                  A deterministic 4-stage pipeline combining GitHub Apps, Tree-sitter AST parsing, Qdrant vector search, and LangGraph orchestration.
                </p>
              </div>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-400 hover:text-indigo-300 shrink-0"
              >
                Full Architecture Walkthrough
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 hover:border-slate-700 bg-slate-950 p-2 sm:p-3 transition-colors duration-300">
              <Image
                src="/images/repomind-architecture-pipeline.png"
                alt="Four-stage RepoMind AI technical pipeline: GitHub App and HMAC webhooks, Tree-sitter AST parser, Qdrant multi-tenant RAG index, and LangGraph plus Langfuse evidence verification"
                width={1280}
                height={620}
                loading="lazy"
                className="w-full h-auto rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: "01",
                  title: "Scoped GitHub App Auth",
                  text: "Select exact repositories via official GitHub App installation. RS256 JWTs issue 1-hour installation tokens.",
                },
                {
                  step: "02",
                  title: "15-Day Sync & Webhooks",
                  text: "Imports the last 15 days of commits to control token usage, then processes future pushes via HMAC-verified webhooks.",
                },
                {
                  step: "03",
                  title: "Tree-sitter AST + Qdrant",
                  text: "Extracts functions, classes, and import dependencies into organization-isolated Qdrant embeddings.",
                },
                {
                  step: "04",
                  title: "Grounded Business Summaries",
                  text: "LangGraph synthesizes plain-English summaries and risk levels while validating file citations in Langfuse.",
                },
              ].map((item) => (
                <div key={item.step} className="bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-xl p-5 space-y-2 transition-all duration-300 ease-out">
                  <span className="font-mono text-xs font-semibold text-indigo-400">STEP {item.step}</span>
                  <h3 className="font-semibold text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases for Managers, Founders, and Teams */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Built for Founders, Managers, and Engineering Teams
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Every stakeholder gets clear progress visibility without extra status meetings or manual reporting spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-6 space-y-3 transition-all duration-300 ease-out">
              <Briefcase className="h-6 w-6 text-indigo-400" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">Non-Technical Founders &amp; CEOs</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Follow daily shipping momentum across internal teams or external agencies. See features completed, bugs resolved, and security-sensitive changes without reading raw Git diffs.
              </p>
              <Link href="/developer-activity-reports" className="inline-block text-xs font-medium text-indigo-400 hover:underline">
                See automated executive digests →
              </Link>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-6 space-y-3 transition-all duration-300 ease-out">
              <Users className="h-6 w-6 text-emerald-400" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">Product &amp; Project Managers</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Filter commits by committer, repository, date range, or risk level. Spot high-risk billing or authentication changes early so QA testing happens before customer impact.
              </p>
              <Link href="/repository-impact-analysis" className="inline-block text-xs font-medium text-emerald-400 hover:underline">
                See commit risk analysis →
              </Link>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:-translate-y-0.5 rounded-2xl p-6 space-y-3 transition-all duration-300 ease-out">
              <Code2 className="h-6 w-6 text-sky-400" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">Software Development Teams</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Cut repetitive Slack check-ins and status-update interruptions. Developers stay focused on shipping while verified GitHub metadata preserves accurate credit for every contribution.
              </p>
              <Link href="/codebase-intelligence" className="inline-block text-xs font-medium text-sky-400 hover:underline">
                See AST + RAG architecture →
              </Link>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="border-t border-slate-900 bg-slate-900/30 py-14 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-400">
                Direct answers about GitHub permissions, code security, token control, and evidence verification.
              </p>
            </div>

            <div className="space-y-3">
              {HOME_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-xl p-5 open:border-indigo-700/60 transition-colors duration-200"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-white text-sm sm:text-base">
                    <span>{faq.question}</span>
                    <span className="text-indigo-400 text-lg leading-none group-open:rotate-45 transition-transform duration-200">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed animate-slide-down">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA & Editorial Links */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Ready to Connect Your Repository?
              </div>
              <h2 className="text-2xl font-bold text-white">
                Start translating GitHub commits into plain-English business clarity
              </h2>
              <p className="text-sm text-slate-300">
                Connect a public or private repository in under 3 minutes, or read our engineering articles and architectural case studies.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-sm tap-smooth"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/blog"
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white tap-smooth"
              >
                Read Engineering Blog
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
