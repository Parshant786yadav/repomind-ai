import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Cpu, FileCode2, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Technical Case Studies & Architecture Benchmarks",
  description:
    "Original RepoMind AI technical case studies and verifiable architectural benchmarks: 15-day commit sync windows, Tree-sitter AST vs text splitting, and Langfuse citation grounding.",
  path: "/case-studies",
  keywords: [
    "AST vs text chunking benchmark",
    "GitHub AI token optimization case study",
    "Langfuse citation grounding",
    "RepoMind AI technical benchmarks",
  ],
});

export default function CaseStudiesPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildArticleJsonLd({
          type: "TechArticle",
          title: "RepoMind AI Technical Case Studies & Architecture Analyses",
          description:
            "Verified engineering analyses of RepoMind AI's 15-day commit sync window, Tree-sitter AST semantic chunking, and Langfuse citation validation.",
          path: "/case-studies",
          publishedAt: "2026-12-10",
          modifiedAt: "2026-12-19",
          author: "RepoMind AI Engineering Team",
          category: "Technical Benchmarks",
        })}
      />
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "Case Studies", path: "/case-studies" }]} />

        <header className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Original Engineering Studies
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Technical Case Studies &amp; Architectural Benchmarks
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Transparent engineering analyses grounded directly in RepoMind AI&apos;s production pipeline, explaining the architectural trade-offs that control LLM token cost, preserve context boundaries, and verify citation accuracy.
          </p>
        </header>

        {/* Case Study 1 */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Study 01 • Cost &amp; Latency Architecture
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
              backend/app/workers/tasks.py
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Bounded 15-Day Historical Sync vs. Full-History Commit Ingestion
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Problem:</strong> Mature repositories frequently contain 2,000+ historical commits. Running multi-node LLM analysis over years of legacy commits during onboarding inflates token spend, saturates worker queues, and adds noise to executive summaries focused on current delivery.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Implemented Solution:</strong> RepoMind AI decouples <em>codebase structural awareness</em> from <em>commit timeline ingestion</em>. On repository connection, `RepositoryIndexer` parses and embeds current source files into Qdrant using Tree-sitter AST, while commit analysis imports only the trailing 15 days (plus pause/resume control via `/stop-import`), leaving all future GitHub `push` webhooks incremental and real-time.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Initial Commit Window</div>
              <div className="text-lg font-bold text-slate-900 mt-1">15 Days Capped</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Future Push Re-indexing</div>
              <div className="text-lg font-bold text-slate-900 mt-1">Modified Files Only</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500 font-medium">Diff Context Cap</div>
              <div className="text-lg font-bold text-slate-900 mt-1">15 Files / 12k Chars</div>
            </div>
          </div>
        </article>

        {/* Case Study 2 */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Study 02 • Retrieval Quality
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
              backend/app/services/intelligence/ast_parser.py
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Tree-sitter AST Symbol Extraction vs. Fixed Character Splitting
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Problem:</strong> Fixed-size character chunking splits functions across arbitrary boundaries, stripping function signatures, class context, and module `import` declarations, causing retrieval to miss callers and dependencies.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Implemented Solution:</strong> RepoMind AI uses native `tree-sitter` grammars for Python, JavaScript, TypeScript, TSX, and Go to emit whole semantic units (`function`, `class`, `method`, `interface`, `type`) tagged with `file_path`, exact `line_start`–`line_end`, SHA-256 `content_hash`, and module `imports`. During commit analysis, Qdrant retrieves the top 6 semantically aligned symbols strictly filtered by `organization_id` and `repository_id`.
          </p>
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5">
            <FileCode2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Every retrieved RAG snippet passes exact `[file_path:line_start-line_end]` coordinates directly into the LangGraph prompt so citations reflect verifiable source boundaries.
            </span>
          </div>
        </article>

        {/* Case Study 3 */}
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Study 03 • Hallucination Mitigation
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium">
              backend/app/services/ai/commit_analyzer_graph.py
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Deterministic Evidence Validation &amp; Langfuse Observability
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Problem:</strong> Executive summaries lose trust immediately if an LLM invents plausible-sounding filenames or overstates impact without grounding in actual changed code.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Implemented Solution:</strong> The Commit Analyzer LangGraph runs a dedicated `evaluate_grounding` stage after LLM generation. Cited `file_path` entries are cross-checked against the commit&apos;s `files_changed` list and retrieved Qdrant snippets, producing a quantitative `evaluation_score` stored alongside the analysis and logged to Langfuse when enabled.
          </p>
          <ul className="text-sm text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              Structured JSON output enforced (`plain_english_summary`, `features_added`, `bugs_fixed`, `risk_level`, `evidence_citations`).
            </li>
            <li className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
              Multi-provider flexibility (`OpenAI`, `Gemini`, `Groq`) logged per analysis (`model_used`).
            </li>
          </ul>
        </article>

        <section className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 uppercase">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Explore Further
            </div>
            <h2 className="text-xl font-bold">Compare RepoMind AI against traditional approaches</h2>
          </div>
          <Link href="/compare" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm shrink-0">
            View Comparisons <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
