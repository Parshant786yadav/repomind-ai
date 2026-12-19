import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Calendar,
  FileBarChart,
  Users,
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
  title: "Developer Activity Reporting: Executive Digests & Verified Metrics",
  description:
    "Automated daily and weekly developer activity reporting for managers and CEOs. Track verified GitHub contributions, focus areas, and team progress without invasive surveillance.",
  path: "/developer-activity-reports",
  keywords: [
    "developer activity reporting",
    "developer activity reporting tool",
    "AI software development reporting",
    "weekly engineering report",
    "GitHub developer productivity dashboard",
  ],
  image: "/images/repomind-dashboard-overview.png",
  imageAlt: "RepoMind AI developer activity chart and executive summary dashboard",
});

const FAQS = [
  {
    question: "How are daily and weekly engineering reports generated?",
    answer:
      "RepoMind AI schedules recurring daily and weekly executive digests via Celery Beat and also lets managers trigger on-demand reports inside the Reports workspace for any connected organization.",
  },
  {
    question: "Does RepoMind AI use keystroke logging or screen monitoring?",
    answer:
      "No. RepoMind AI reports strictly on verified GitHub repository commits, lines changed, commit frequency, and AI-identified functional focus areas. It measures shipped engineering outcomes rather than invasive desktop surveillance.",
  },
];

export default function DeveloperActivityReportsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <JsonLd
        data={buildSoftwareApplicationJsonLd({
          name: "RepoMind AI Developer Activity Reporting",
          url: `${SITE_URL}/developer-activity-reports`,
          screenshot: `${SITE_URL}/images/repomind-dashboard-overview.png`,
          description:
            "Developer activity reporting tool generating daily and weekly plain-English executive summaries and verified contributor charts.",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <Breadcrumbs items={[{ name: "Developer Activity Reports", path: "/developer-activity-reports" }]} />

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
              <FileBarChart className="h-3.5 w-3.5" aria-hidden="true" />
              Automated Engineering Reporting
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Developer Activity Reporting Without Status Meetings
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Instead of chasing Slack check-ins or building Friday spreadsheets, get verified contributor breakdowns, focus area tags, comparison bar charts, and automated daily or weekly executive briefs straight from GitHub commits.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                Generate Your First Report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/compare/repomind-vs-developer-analytics"
                className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-medium px-5 py-3 rounded-xl transition-colors"
              >
                Compare vs. Vanity Trackers
              </Link>
            </div>
          </div>

          <figure className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
            <Image
              src="/images/repomind-dashboard-overview.png"
              alt="RepoMind AI Executive Overview displaying Developer Work Comparison bar chart and Combined Engineering Summary"
              width={1280}
              height={760}
              priority
              className="w-full h-auto rounded-xl"
            />
          </figure>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Calendar,
              title: "Flexible Date Filtering",
              text: "Switch instantly between Today, Yesterday, All, or custom From–To date windows across Overview, Commit Insights, and Developer Activity.",
            },
            {
              icon: BarChart3,
              title: "Work Comparison Chart",
              text: "Toggle cleanly between total code lines changed (+added / -removed) and commit count per verified developer.",
            },
            {
              icon: BadgeCheck,
              title: "Verified GitHub Identity",
              text: "Tracks GitHub login attribution and commit verification status alongside each contributor's functional focus areas.",
            },
            {
              icon: Users,
              title: "Daily & Weekly Digests",
              text: "Combines scattered commits into one executive brief with Key Highlights, Bugs Fixed, and Risk Alerts.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                <Icon className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <h2 className="font-bold text-slate-900">{card.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.text}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-slate-900">Outcomes Over Surveillance</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Counting raw lines of code or monitoring mouse activity drives toxic incentives and artificial churn. RepoMind AI pairs contributor volume with plain-English focus summaries (such as <em>Payment Checkout</em> or <em>AST Indexing</em>) so leaders see what capabilities shipped, and developers get fair credit for complex architectural fixes.
            </p>
            <Link
              href="/blog/measuring-developer-contributions-without-toxic-surveillance"
              className="inline-block text-sm font-semibold text-indigo-600 hover:underline"
            >
              Read our guide on fair developer measurement →
            </Link>
          </div>
          <figure className="bg-slate-950 rounded-xl p-2">
            <Image
              src="/images/repomind-ai-chat-reports.png"
              alt="RepoMind AI Weekly Executive Report highlighting engineering progress and risk alerts alongside AI Chat"
              width={1200}
              height={740}
              loading="lazy"
              className="w-full h-auto rounded-lg"
            />
          </figure>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="bg-white border border-slate-200 rounded-xl p-5">
                <summary className="cursor-pointer font-semibold text-slate-900 text-sm sm:text-base">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
