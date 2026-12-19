import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Database,
  FileCode2,
  MessageSquare,
  ShieldCheck,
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
  title: "AI Codebase Intelligence: Tree-sitter AST, Qdrant RAG & AI Chat",
  description:
    "Explore AI codebase understanding with RepoMind AI. Parse Python, TypeScript, JavaScript, and Go with Tree-sitter AST, search Qdrant RAG, and chat with repository history.",
  path: "/codebase-intelligence",
  keywords: [
    "AI codebase understanding",
    "GitHub repository analyzer",
    "AST and RAG code intelligence",
    "AI chat with GitHub repository",
    "Tree-sitter Qdrant codebase search",
  ],
  image: "/images/repomind-architecture-pipeline.png",
  imageAlt: "RepoMind AI AST parsing, Qdrant vector RAG, and LangGraph orchestration architecture",
});

const FAQS = [
  {
    question: "Why use Tree-sitter AST parsing instead of naive text chunking?",
    answer:
      "Splitting source files every 500 characters cuts functions and classes mid-logic. Tree-sitter extracts complete functions, classes, methods, interfaces, type aliases, exact line ranges, and import statements so RAG retrieval returns coherent architectural symbols.",
  },
  {
    question: "Can I ask Executive AI Chat about specific repositories or all connected repos?",
    answer:
      "Yes. In /dashboard/chat, you can scope a conversation to a single repository or query across your organization's connected repositories. The LangGraph chat workflow classifies intent across commit history, developer contributions, and codebase architecture.",
  },
];

export default function CodebaseIntelligencePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: "RepoMind AI Codebase Intelligence",
          url: `${SITE_URL}/codebase-intelligence`,
          screenshot: `${SITE_URL}/images/repomind-architecture-pipeline.png`,
          description:
            "AI codebase understanding platform combining Tree-sitter AST symbol extraction, organization-isolated Qdrant RAG, and conversational Executive AI Chat.",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        <Breadcrumbs items={[{ name: "AI Codebase Intelligence", path: "/codebase-intelligence" }]} theme="dark" />

        <section className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-sky-950/70 border border-sky-800/60 text-sky-300 text-xs font-medium px-3 py-1.5 rounded-full">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            AST + Qdrant RAG + LangGraph Chat
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            AI Codebase Understanding Backed by Real Architecture Context
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            True repository intelligence requires knowing how files connect, not just scanning isolated lines. RepoMind AI builds an incremental AST symbol graph in Qdrant and pairs it with Executive AI Chat so leaders can ask questions about architecture, history, and ownership anytime.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Index Your Codebase Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-200 font-medium px-5 py-3 rounded-xl transition-colors"
            >
              Read AST vs. Text Chunking Study
            </Link>
          </div>
        </section>

        <figure className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
          <Image
            src="/images/repomind-architecture-pipeline.png"
            alt="RepoMind AI codebase intelligence pipeline connecting GitHub webhooks, Tree-sitter AST parsing, Qdrant vector RAG, and LangGraph verification"
            width={1280}
            height={620}
            priority
            className="w-full h-auto rounded-xl"
          />
        </figure>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2.5">
            <FileCode2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">4 Languages, 5 Symbol Types</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Tree-sitter extracts `function`, `class`, `method`, `interface`, and `type` symbols across Python, TypeScript, TSX, JavaScript, and Go.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2.5">
            <Database className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Incremental Qdrant Sync</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              On each push, only modified files are re-parsed and updated in Qdrant, keeping semantic embeddings fresh with low overhead.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2.5">
            <ShieldCheck className="h-5 w-5 text-indigo-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Strict Tenant Isolation</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Every Qdrant retrieval enforces `FieldCondition(key=&quot;organization_id&quot;)` so vector search never crosses workspace boundaries.
            </p>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2.5">
            <MessageSquare className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h2 className="font-semibold text-white">Intent-Routed AI Chat</h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Combines structured PostgreSQL commit/developer records with Qdrant semantic code search and clickable evidence citations.
            </p>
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
      </main>

      <PublicFooter />
    </div>
  );
}
