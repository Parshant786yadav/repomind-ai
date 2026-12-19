export interface ComparisonPageData {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  competitorLabel: string;
  intro: string;
  whenAlternativeMakesSense: string;
  whenRepostoryWins: string;
  rows: Array<{
    criterion: string;
    repostory: string;
    alternative: string;
  }>;
  relatedSolutionHref: string;
  relatedSolutionLabel: string;
}

export const COMPARISONS: ComparisonPageData[] = [
  {
    slug: "repostory-vs-raw-github",
    title: "Repostory vs. Reading Raw GitHub Commits & Pull Requests",
    metaTitle: "Repostory vs. Raw GitHub: Visibility for Non-Technical Leaders",
    metaDescription:
      "Compare reading raw GitHub commit logs and pull request diffs versus Repostory plain-English summaries, impact analysis, and executive reports.",
    keywords: [
      "Repostory vs GitHub",
      "GitHub for non-technical managers",
      "understand GitHub without coding",
    ],
    competitorLabel: "Raw GitHub UI",
    intro:
      "GitHub is engineered for software developers reviewing line-by-line code diffs, not for CEOs, founders, or product managers trying to understand business progress across multiple repositories.",
    whenAlternativeMakesSense:
      "Engineers performing peer code reviews, merging branches, managing CI checks, and commenting on specific syntax lines should always work inside GitHub Pull Requests.",
    whenRepostoryWins:
      "Non-technical founders, CEOs, and PMs who want automated daily/weekly summaries, release risk alerts, and plain-English answers backed by verifiable file and line citations, without interrupting developers.",
    rows: [
      {
        criterion: "Audience",
        repostory: "Non-technical CEOs, founders, PMs, and cross-functional leaders",
        alternative: "Software engineers and code reviewers",
      },
      {
        criterion: "Commit readability",
        repostory: "Plain-English summary, capabilities added, bugs fixed, and business impact",
        alternative: "Cryptic commit titles and raw unified code diffs",
      },
      {
        criterion: "Cross-repo executive reporting",
        repostory: "Combined daily/weekly executive digests & date-filtered team summaries",
        alternative: "Manual inspection per repository and branch",
      },
      {
        criterion: "Release risk triage",
        repostory: "4-tier AI risk classification (low, medium, high, critical)",
        alternative: "Manual code inspection required to judge impact",
      },
      {
        criterion: "Question answering",
        repostory: "Executive AI Chat over commit history and AST + Qdrant RAG context",
        alternative: "Keyword search or asking engineers directly",
      },
    ],
    relatedSolutionHref: "/github-commit-analyzer",
    relatedSolutionLabel: "Explore GitHub Commit Analyzer",
  },
  {
    slug: "repostory-vs-commit-summarizers",
    title: "Repostory vs. Basic Git Diff Commit Summarizers",
    metaTitle: "Repostory vs. Basic Commit Summarizers: AST + RAG + Evidence",
    metaDescription:
      "See why deep repository intelligence using Tree-sitter AST, organization-isolated Qdrant RAG, and Langfuse verification outperforms single-diff prompt wrappers.",
    keywords: [
      "best GitHub repo analyzer",
      "AI commit summarizer comparison",
      "AST RAG vs diff wrapper",
    ],
    competitorLabel: "Basic Diff Summarizers",
    intro:
      "Simple commit summarizers pass an isolated Git diff patch to an LLM prompt. Without understanding callers, schemas, or imports elsewhere in the repository, shallow wrappers often produce generic or hallucinated summaries.",
    whenAlternativeMakesSense:
      "Solo developers who only want a quick auto-generated PR description or commit message draft inside their local Git workflow.",
    whenRepostoryWins:
      "Organizations that need trustworthy executive intelligence, cross-file impact context, strict multi-tenant security, and verified file/line citations audited via Langfuse.",
    rows: [
      {
        criterion: "Repository context",
        repostory: "Tree-sitter AST parsing + Qdrant RAG retrieving related functions and imports",
        alternative: "Isolated single-commit diff text only",
      },
      {
        criterion: "Hallucination guardrails",
        repostory: "Evidence validation verifying cited files against commit & RAG context in Langfuse",
        alternative: "Unverified free-form LLM prose",
      },
      {
        criterion: "Token cost control",
        repostory: "15-day initial sync cap, incremental file re-indexing, and Import ON/Stopped toggle",
        alternative: "Often re-scans full history or charges per raw token dump",
      },
      {
        criterion: "Conversational Q&A",
        repostory: "Multi-intent Executive AI Chat combining SQL commit history + Qdrant RAG",
        alternative: "Usually none or single-file chat",
      },
      {
        criterion: "GitHub Security",
        repostory: "Scoped GitHub App OAuth, Fernet encryption, HMAC-SHA256 webhooks",
        alternative: "Often requires broad Personal Access Tokens",
      },
    ],
    relatedSolutionHref: "/code-change-explainer",
    relatedSolutionLabel: "Explore AI Code Change Explainer",
  },
  {
    slug: "repostory-vs-developer-analytics",
    title: "Repostory vs. Traditional Developer Activity Trackers",
    metaTitle: "Repostory vs. Developer Analytics: Outcomes Over Vanity Metrics",
    metaDescription:
      "Compare plain-English engineering intelligence and verified capability reporting against vanity commit counters and invasive developer monitoring tools.",
    keywords: [
      "developer activity reporting tool",
      "engineering visibility without surveillance",
      "AI software development reporting",
    ],
    competitorLabel: "Vanity / Surveillance Trackers",
    intro:
      "Traditional developer analytics tools either reduce engineering to vanity counts (commits per day, lines of code) or rely on invasive desktop surveillance that erodes developer trust.",
    whenAlternativeMakesSense:
      "Teams purely tracking DORA pipeline deployment frequency and CI/CD build times for DevOps infrastructure benchmarking.",
    whenRepostoryWins:
      "Leaders who want to understand *what* was actually built, fixed, and improved in plain English, paired with verified GitHub attribution and functional focus areas without spyware.",
    rows: [
      {
        criterion: "What is measured",
        repostory: "Capabilities shipped, bugs fixed, business impact, risk level, and verified focus areas",
        alternative: "Raw commit counts, hours logged, or keystroke/screen surveillance",
      },
      {
        criterion: "Impact on engineering culture",
        repostory: "Non-intrusive GitHub webhook analysis; eliminates status-update interruptions",
        alternative: "Encourages commit splitting or distrust due to monitoring",
      },
      {
        criterion: "Executive readability",
        repostory: "Plain-English daily & weekly narratives with optional technical evidence",
        alternative: "Charts without explanation of what changed for customers",
      },
      {
        criterion: "Identity verification",
        repostory: "Tracks verified GitHub signatures and GitHub login attribution",
        alternative: "Often relies on unverified local git config names",
      },
    ],
    relatedSolutionHref: "/developer-activity-reports",
    relatedSolutionLabel: "Explore Developer Activity Reports",
  },
];
