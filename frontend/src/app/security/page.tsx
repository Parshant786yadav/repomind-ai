import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileCheck2,
  KeyRound,
  Lock,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Security & Multi-Tenant Architecture: Private Repo Protection",
  description:
    "How RepoMind AI protects private GitHub repositories: scoped GitHub App OAuth, Fernet token encryption, HMAC-SHA256 webhooks, and strict organization_id tenant isolation.",
  path: "/security",
  keywords: [
    "GitHub AI security",
    "private repository AI security",
    "multi-tenant Qdrant isolation",
    "GitHub App OAuth security",
  ],
});

const SECURITY_CONTROLS = [
  {
    icon: KeyRound,
    title: "Scoped GitHub App (No Personal Access Tokens)",
    text: "Organizations grant access only to explicitly selected repositories. The backend signs short-lived RS256 App JWTs and exchanges them for 1-hour installation access tokens instead of storing long-lived broad user PATs.",
  },
  {
    icon: Lock,
    title: "Fernet Encryption at Rest",
    text: "Sensitive OAuth tokens are encrypted using symmetric Fernet encryption (`ENCRYPTION_KEY`) before being persisted in PostgreSQL.",
  },
  {
    icon: Database,
    title: "Strict Multi-Tenant Isolation",
    text: "Every tenant table (`Repository`, `GitHubInstallation`, `Commit`, `CommitAnalysis`, `DeveloperIdentity`, `CodeChunk`, `Report`, `ChatSession`) carries an `organization_id` key. FastAPI dependencies (`get_current_org`) verify membership before queries, and Qdrant vector searches enforce `FieldCondition(key='organization_id')`.",
  },
  {
    icon: Webhook,
    title: "HMAC-SHA256 Verified & Idempotent Webhooks",
    text: "Incoming GitHub webhooks require valid `X-Hub-Signature-256` signatures computed against `GITHUB_WEBHOOK_SECRET`, with `X-GitHub-Delivery` tracking preventing replay or duplicate ingestion.",
  },
  {
    icon: FileCheck2,
    title: "Evidence Grounding Verification",
    text: "AI summaries include file paths, line spans, and commit SHAs cross-checked against real commit files and retrieved AST snippets before storage.",
  },
  {
    icon: ShieldCheck,
    title: "No Search Indexing of Private Workspaces",
    text: "All `/dashboard/*`, `/auth/*`, and `/login` routes enforce `noindex, nofollow` metadata, `X-Robots-Tag` headers, and `robots.txt` exclusions so private workspaces never enter search indexes.",
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "Security", path: "/security" }]} theme="dark" />

        <header className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-xs font-medium px-3 py-1.5 rounded-full">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Security &amp; Tenant Isolation
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            Designed for Private Repositories and Multi-Tenant Isolation
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Connecting source code to an AI platform requires verifiable architectural guarantees. Below is the exact security model implemented in RepoMind AI across GitHub authentication, storage, vector retrieval, and webhooks.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SECURITY_CONTROLS.map((ctrl) => {
            const Icon = ctrl.icon;
            return (
              <div key={ctrl.title} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-3">
                <Icon className="h-6 w-6 text-emerald-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-white">{ctrl.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{ctrl.text}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Questions about self-hosting or enterprise deployment?</h2>
            <p className="text-sm text-slate-300">
              Review our AWS ECS Fargate &amp; Docker Compose documentation or contact our engineering team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/docs" className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">
              View Docs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex items-center gap-1.5 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-5 py-2.5 rounded-xl text-sm">
              Contact Security Team
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
