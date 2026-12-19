import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Database,
  Lock,
  Server,
  Webhook,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Technical Documentation: Setup, AST Indexing, Webhooks & Deployment",
  description:
    "Official RepoMind AI product documentation covering GitHub App OAuth, HMAC-SHA256 webhooks, Tree-sitter AST languages, Qdrant isolation, LLM providers, and AWS ECS deployment.",
  path: "/docs",
  keywords: [
    "RepoMind AI documentation",
    "GitHub App webhook setup",
    "Tree-sitter AST languages",
    "Qdrant multi-tenant RAG",
    "Docker Compose AWS ECS deployment",
  ],
});

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildArticleJsonLd({
          type: "TechArticle",
          title: "RepoMind AI Technical Documentation",
          description:
            "Reference guide for GitHub App connection, webhook verification, AST parsing, vector indexing, LLM configuration, and self-hosted deployment.",
          path: "/docs",
          publishedAt: "2026-12-01",
          modifiedAt: "2026-12-19",
          author: "RepoMind AI Engineering Team",
          category: "Documentation",
        })}
      />
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        <Breadcrumbs items={[{ name: "Documentation", path: "/docs" }]} />

        <header className="space-y-3 border-b border-slate-200 pb-8">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Product &amp; Architecture Reference
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            RepoMind AI Documentation
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            Verified technical reference for connecting GitHub repositories, managing commit sync windows, configuring AI providers, and understanding multi-tenant isolation.
          </p>
        </header>

        {/* Quick Navigation */}
        <nav aria-label="Documentation sections" className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">On This Page</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm font-medium text-indigo-600">
            <a href="#github-app" className="hover:underline">1. GitHub App OAuth &amp; Permissions</a>
            <a href="#webhooks" className="hover:underline">2. Webhook Ingestion &amp; 15-Day Sync</a>
            <a href="#ast-rag" className="hover:underline">3. Tree-sitter AST &amp; Qdrant RAG</a>
            <a href="#llm-eval" className="hover:underline">4. LLM Providers &amp; Langfuse Checks</a>
            <a href="#deployment" className="hover:underline">5. Docker &amp; AWS ECS Architecture</a>
            <a href="#workflows" className="hover:underline">6. Dashboard Workflows &amp; Guides</a>
          </div>
        </nav>

        <section id="github-app" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">1. GitHub App OAuth &amp; Scoped Permissions</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            RepoMind AI authenticates via an official GitHub App (`GITHUB_APP_ID`, `GITHUB_APP_SLUG`) rather than asking users for broad Personal Access Tokens. Users sign in with GitHub OAuth or email/password, then authorize the GitHub App on specific personal or organization repositories.
          </p>
          <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
            <li><strong>Short-lived tokens:</strong> The backend signs an RS256 App JWT with `GITHUB_PRIVATE_KEY` and exchanges it for 1-hour Installation Access Tokens.</li>
            <li><strong>Encrypted persistence:</strong> OAuth secrets and tokens are encrypted at rest with Fernet (`ENCRYPTION_KEY`) before storage in PostgreSQL.</li>
            <li><strong>Instant revocation:</strong> Disconnect individual repositories from `/dashboard/repositories` or uninstall the app from GitHub Settings anytime.</li>
          </ul>
        </section>

        <section id="webhooks" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Webhook className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">2. Webhook Verification &amp; 15-Day Smart Sync</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            Incoming events at `POST /api/v1/webhooks/github` are verified using `HMAC-SHA256` against `GITHUB_WEBHOOK_SECRET` (`X-Hub-Signature-256`). Every `X-GitHub-Delivery` UUID is persisted in `webhook_deliveries` for idempotency so GitHub retries never trigger duplicate analysis.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 space-y-1.5">
            <div><strong>Historical import cap:</strong> Connecting a repository imports only the last 15 days of commits to avoid excessive token spend on ancient history.</div>
            <div><strong>Pause/Resume toggle:</strong> Managers can stop or resume historical importing per repository while live `push` webhook processing remains active.</div>
          </div>
        </section>

        <section id="ast-rag" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-sky-600" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">3. Tree-sitter AST Parsing &amp; Qdrant RAG</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            `ASTCodeParser` parses supported source files into semantic symbols (`function`, `class`, `method`, `interface`, `type`), line spans (`line_start`–`line_end`), SHA-256 content hashes, and import dependencies, skipping `node_modules`, `.git`, `.next`, `dist`, `build`, `__pycache__`, and `.venv`.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                  <th className="py-2 pr-4">Language</th>
                  <th className="py-2 pr-4">Extensions</th>
                  <th className="py-2">Extracted AST Symbols</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Python</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">.py</td>
                  <td className="py-2.5">functions, classes, imports</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">TypeScript / TSX</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">.ts, .tsx</td>
                  <td className="py-2.5">functions, classes, methods, interfaces, type aliases, imports</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">JavaScript / JSX</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">.js, .jsx</td>
                  <td className="py-2.5">functions, classes, methods, imports</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Go</td>
                  <td className="py-2.5 pr-4 font-mono text-xs">.go</td>
                  <td className="py-2.5">functions, methods, type declarations, imports</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every Qdrant vector search enforces `FieldCondition(key=&quot;organization_id&quot;, match=MatchValue(value=str(org_id)))` so one organization can never retrieve embeddings from another tenant.
          </p>
        </section>

        <section id="llm-eval" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">4. LLM Orchestration &amp; Langfuse Grounding</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            RepoMind AI orchestrates commit analysis and chat via LangGraph workflows supporting OpenAI (`gpt-4o`), Google Gemini (`gemini-2.0-flash`), and Groq (`openai/gpt-oss-120b`). Embeddings support OpenAI (`text-embedding-3-small`), Gemini (`text-embedding-004`), and a deterministic local token-hashing fallback when no external embedding key is set.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            The `evaluate_grounding` node verifies that cited `file_path` entries exist in the actual commit diff or Qdrant RAG context and logs trace telemetry and grounding scores to Langfuse when enabled.
          </p>
        </section>

        <section id="deployment" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900">5. Infrastructure &amp; Production Topology</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            Local development runs via Docker Compose (`postgres:16-alpine`, `redis:7-alpine`, `qdrant:v1.12.1`, FastAPI backend, `celery-worker`, `celery-beat`, and Next.js frontend). AWS production guidance in `infra/aws/` maps these into ECS Fargate services behind an ALB with Amazon RDS PostgreSQL 16 (Multi-AZ), ElastiCache Redis, Qdrant Cloud/ECS persistent storage, and AWS Secrets Manager.
          </p>
        </section>

        <section id="workflows" className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase">
              <Database className="h-4 w-4" aria-hidden="true" />
              Next Steps
            </div>
            <h2 className="text-xl font-bold">Ready to follow the step-by-step setup guide?</h2>
            <p className="text-sm text-slate-300">
              See screen-by-screen instructions for connecting your first repository or review our security architecture.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/how-to-use" className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">
              Step-by-Step Guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/security" className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-medium px-5 py-2.5 rounded-xl text-sm">
              Security Model
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
