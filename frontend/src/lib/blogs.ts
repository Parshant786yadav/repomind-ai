export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  keywords: string[];
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  author: string;
  relatedSolution?: {
    href: string;
    label: string;
  };
  sections: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

export const BLOG_POSTS_PER_PAGE = 9;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "github-ai-repository-analyzer-for-non-technical-managers",
    title: "GitHub AI Repository Analyzer: How Managers Understand Code Without Reading It",
    description:
      "Learn how a GitHub AI repository analyzer turns raw commits and pull requests into plain-English business impact summaries for CEOs and project managers.",
    category: "GitHub AI",
    keywords: ["GitHub repository analyzer", "AI GitHub commit analyzer", "GitHub intelligence for managers"],
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-19",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/github-commit-analyzer", label: "Explore GitHub Commit Analyzer" },
    sections: [
      {
        heading: "Why Non-Technical Leaders Struggle with Raw GitHub Activity",
        paragraphs: [
          "Every day, engineering teams push dozens of commits to GitHub with cryptic messages like 'fix race condition in checkout mutex' or 'refactor auth middleware'. For a CEO, founder, or product manager, these updates reveal almost nothing about customer value, release readiness, or business risk.",
          "Traditional GitHub dashboards count commits and lines of code, which creates vanity metrics without context. An AI GitHub repository analyzer bridges this gap by reading the actual code diff alongside the surrounding codebase and explaining what changed in clear, everyday English.",
        ],
      },
      {
        heading: "How RepoMind AI Translates Code Into Business Impact",
        paragraphs: [
          "Instead of summarizing only the commit title, RepoMind AI parses your repository with Tree-sitter AST analysis and retrieves related functions from Qdrant vector RAG. That means the AI understands how a small change in one file affects billing, login security, or user experience across the product.",
          "Every explanation includes verifiable evidence, exact commit references, file paths, and line numbers, so leaders can trust what is reported without guessing.",
        ],
      },
    ],
  },
  {
    slug: "best-github-repo-analyser-tools-2026",
    title: "What Makes an Accurate GitHub Repo Analyzer? (AST + RAG + Evidence)",
    description:
      "Compare shallow commit summarizers with deep GitHub repository analyzers powered by Tree-sitter AST parsing, Qdrant RAG, and LangGraph orchestration.",
    category: "Product Comparison",
    keywords: ["GitHub repository analyzer", "AI codebase understanding", "GitHub commit summarizer"],
    publishedAt: "2026-12-16",
    readTime: "7 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/codebase-intelligence", label: "Explore AI Codebase Intelligence" },
    sections: [
      {
        heading: "Shallow Diff Wrappers vs. Deep Repository Intelligence",
        paragraphs: [
          "Many AI tools simply send a raw Git diff to an LLM and ask for a summary. Without knowing what the rest of the repository does, the model hallucinates or gives vague answers like 'updated helper functions'.",
          "A reliable GitHub repo analyzer combines Abstract Syntax Tree (AST) parsing with Retrieval-Augmented Generation (RAG) so the AI sees callers, dependencies, and data models before writing a single sentence.",
        ],
      },
      {
        heading: "Non-Negotiable Features for Teams",
        paragraphs: [
          "Look for three essentials: (1) scoped GitHub App OAuth permissions rather than risky Personal Access Tokens, (2) multi-tenant data isolation so private code never leaks, and (3) evidence citations linking every claim back to real files and line numbers.",
        ],
      },
    ],
  },
  {
    slug: "how-to-explain-github-commits-in-plain-english",
    title: "How to Explain GitHub Commits in Plain English Automatically",
    description:
      "Stop asking engineers for daily status updates. Automate AI code change explanations using GitHub push webhooks and LangGraph workflows.",
    category: "Engineering Visibility",
    keywords: ["AI code change explanation", "explain GitHub commits", "GitHub webhook AI"],
    publishedAt: "2026-12-14",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/code-change-explainer", label: "Explore AI Code Change Explainer" },
    sections: [
      {
        heading: "The Hidden Cost of Status Meetings",
        paragraphs: [
          "Engineering standups and Slack check-ins often exist solely because stakeholders cannot read GitHub. Interrupting developers to translate their own work slows down shipping.",
          "With webhook-driven AI analysis, every push is automatically translated into: What Was Done, New Capabilities, Issues Fixed, and Business Impact, within moments of the commit landing.",
        ],
      },
      {
        heading: "Separating Executive Summaries from Technical Noise",
        paragraphs: [
          "Managers need to see who worked on what, how much changed, and whether it carries low or high risk, while keeping commit SHAs and file paths tucked cleanly under an optional 'Technical Evidence' toggle.",
        ],
      },
    ],
  },
  {
    slug: "ast-and-rag-for-github-code-understanding",
    title: "How Tree-sitter AST and Vector RAG Power Accurate Codebase AI",
    description:
      "A clear guide to how Abstract Syntax Trees (AST) and Qdrant vector RAG give AI codebase understanding deep architectural context.",
    category: "AI Architecture",
    keywords: ["AI codebase understanding", "Tree-sitter AST", "Qdrant RAG code search"],
    publishedAt: "2026-12-12",
    readTime: "8 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/codebase-intelligence", label: "Explore AI Codebase Intelligence" },
    sections: [
      {
        heading: "Why Chunking Code by Character Count Fails",
        paragraphs: [
          "Splitting source code every 500 characters cuts functions in half and destroys context. Tree-sitter parses Python, TypeScript, JavaScript, and Go into exact functions, classes, interfaces, and import dependencies.",
          "Indexing semantic AST symbols into Qdrant ensures that when a manager asks 'What changed in authentication?', the AI retrieves the exact login and token-verification functions.",
        ],
      },
      {
        heading: "Multi-Tenant Isolation in Vector Databases",
        paragraphs: [
          "In a multi-tenant SaaS platform, every Qdrant search must enforce an organization_id filter so one company's codebase embeddings can never be retrieved by another tenant.",
        ],
      },
    ],
  },
  {
    slug: "automated-daily-weekly-engineering-reports-for-ceos",
    title: "Automated Daily & Weekly Engineering Reports for CEOs and VPs",
    description:
      "Generate AI software development reporting directly from verified GitHub commits without manual spreadsheets or Friday check-ins.",
    category: "Leadership",
    keywords: ["AI software development reporting", "weekly engineering report", "developer activity reporting tool"],
    publishedAt: "2026-12-10",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/developer-activity-reports", label: "Explore Developer Activity Reports" },
    sections: [
      {
        heading: "From 40 Commits to One Executive Brief",
        paragraphs: [
          "CEOs don't want to read 40 separate commit summaries at the end of the day. They want one synthesized brief: what features shipped, which customer bugs were resolved, who drove each initiative, and whether any high-risk changes need attention.",
          "RepoMind AI combines daily and weekly commits into a single cohesive narrative plus per-developer contribution summaries and risk alerts.",
        ],
      },
    ],
  },
  {
    slug: "github-app-oauth-vs-personal-access-tokens-security",
    title: "GitHub App OAuth vs. Personal Access Tokens: Why Security Matters for AI Tools",
    description:
      "Understand why modern GitHub AI platforms use scoped GitHub App installations and short-lived tokens instead of risky personal access tokens.",
    category: "Security",
    keywords: ["GitHub App OAuth", "GitHub security", "private repository AI security"],
    publishedAt: "2026-12-08",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/github-commit-analyzer", label: "Explore GitHub Commit Analyzer" },
    sections: [
      {
        heading: "The Risk of Broad Personal Access Tokens",
        paragraphs: [
          "Asking users to paste a Personal Access Token (PAT) exposes every repository they own and never expires cleanly. GitHub Apps solve this by letting organizations grant read-only access strictly to selected repositories.",
          "Installation tokens last only 1 hour, are signed via RS256 App keys, and incoming webhooks are verified with HMAC-SHA256 signatures.",
        ],
      },
    ],
  },
  {
    slug: "measuring-developer-contributions-without-toxic-surveillance",
    title: "Measuring Developer Contributions Fairly: Verified Metadata & Business Impact",
    description:
      "How a developer activity reporting tool can track team velocity, focus areas, and verified commit attribution without invasive screen monitoring.",
    category: "Team Culture",
    keywords: ["developer activity reporting tool", "verified GitHub commits", "fair engineering metrics"],
    publishedAt: "2026-12-06",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/developer-activity-reports", label: "Explore Developer Activity Reports" },
    sections: [
      {
        heading: "Focus on Outcomes, Not Keystrokes",
        paragraphs: [
          "Great engineering leaders measure what shipped and what problems were solved, not mouse clicks. Using verified GitHub commit metadata, RepoMind AI highlights each developer's focus areas (such as Payment Checkout, Mobile UI, or API Performance) and their real business impact.",
        ],
      },
    ],
  },
  {
    slug: "ai-chat-for-your-github-repository-history",
    title: "Ask Anything About Your Codebase: Executive AI Chat for GitHub History",
    description:
      "How product managers and founders use conversational AI chat over GitHub history to answer 'When was this fixed?' in seconds.",
    category: "AI Chat",
    keywords: ["AI chat with GitHub repo", "ask questions about codebase", "RAG codebase chat"],
    publishedAt: "2026-12-04",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/codebase-intelligence", label: "Explore AI Codebase Intelligence" },
    sections: [
      {
        heading: "Instant Answers Backed by Evidence",
        paragraphs: [
          "Instead of pinging senior engineers to ask why a feature behaves a certain way or who fixed a billing bug last Tuesday, managers can ask RepoMind Executive AI Chat directly and receive plain-English answers with clickable file and line citations.",
        ],
      },
    ],
  },
  {
    slug: "how-to-reduce-llm-token-costs-when-analyzing-github-repos",
    title: "How Smart 15-Day Sync Windows Cut GitHub AI Token Costs",
    description:
      "Why importing only the last 15 days of commits plus real-time future webhooks delivers immediate visibility without reprocessing years of history.",
    category: "Cost Optimization",
    keywords: ["GitHub AI cost optimization", "LLM token optimization", "incremental code indexing"],
    publishedAt: "2026-12-02",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/github-commit-analyzer", label: "Explore GitHub Commit Analyzer" },
    sections: [
      {
        heading: "You Need Today's Progress, Not Two-Year-Old Typos",
        paragraphs: [
          "When onboarding a repository with 2,000 historical commits, analyzing ancient history wastes thousands of LLM tokens. By capping initial commit imports to the last 15 days while keeping current code AST-indexed and listening to future push webhooks, teams get instant value without runaway token bills.",
        ],
      },
    ],
  },
  {
    slug: "detecting-high-risk-code-changes-before-they-hit-production",
    title: "Spotting High-Risk GitHub Changes Early with AI Code Impact Analysis",
    description:
      "Learn how GitHub code impact analysis flags risky changes to authentication, payments, and database schemas for non-technical stakeholders.",
    category: "Risk Management",
    keywords: ["GitHub code impact analysis", "code impact analysis", "release risk scoring"],
    publishedAt: "2026-11-29",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/repository-impact-analysis", label: "Explore Code Impact Analysis" },
    sections: [
      {
        heading: "Knowing When to Ask for Extra QA",
        paragraphs: [
          "Not every commit carries the same risk. Changing a button color is low risk; modifying OAuth token validation or Stripe webhook handling is high risk. Automated risk badges help PMs schedule QA testing before customers are impacted.",
        ],
      },
    ],
  },
  {
    slug: "langfuse-observability-and-evidence-grounding-in-code-ai",
    title: "Preventing AI Hallucinations in Code Analysis with Langfuse & Grounding Checks",
    description:
      "How RepoMind AI verifies every file and line citation against real commits and logs quality scores to Langfuse.",
    category: "AI Evaluation",
    keywords: ["Langfuse evaluation", "prevent AI hallucinations in code", "evidence-grounded AI"],
    publishedAt: "2026-11-25",
    readTime: "7 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/repository-impact-analysis", label: "Explore Code Impact Analysis" },
    sections: [
      {
        heading: "Trust Requires Verification",
        paragraphs: [
          "An AI summary is only useful if it is truthful. RepoMind AI's LangGraph pipeline includes an evaluation node that cross-checks every cited file path against the actual commit diff and RAG context, logging an evidence-grounding score to Langfuse.",
        ],
      },
    ],
  },
  {
    slug: "non-technical-founders-guide-to-tracking-software-projects",
    title: "The Non-Technical Founder's Guide to Tracking Software Projects on GitHub",
    description:
      "A practical playbook for startup founders and agency clients to stay aligned with developers using automated GitHub intelligence.",
    category: "Founders",
    keywords: ["non-technical founder GitHub", "track software progress on GitHub", "GitHub for founders"],
    publishedAt: "2026-11-20",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/developer-activity-reports", label: "Explore Developer Activity Reports" },
    sections: [
      {
        heading: "Bridge the Communication Gap Without Micromanaging",
        paragraphs: [
          "Non-technical founders often feel blind between sprint demos. Connecting your GitHub repository to RepoMind AI gives you a daily window into real progress, what was built, why it matters, and who built it, without ever opening a code editor.",
        ],
      },
    ],
  },
  {
    slug: "how-to-summarize-github-commits-for-weekly-stakeholder-updates",
    title: "Tutorial: How to Automate Weekly Stakeholder Engineering Updates From GitHub",
    description:
      "Step-by-step tutorial on turning scattered GitHub commits across multiple repositories into one clear weekly stakeholder brief.",
    category: "Tutorials",
    keywords: ["GitHub commit summarizer", "weekly engineering summary", "AI software development reporting"],
    publishedAt: "2026-12-17",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/developer-activity-reports", label: "Explore Developer Activity Reports" },
    sections: [
      {
        heading: "Why Manual Friday Updates Always Slip",
        paragraphs: [
          "Engineering leads often spend Friday afternoons digging through merged pull requests and Jira tickets to write a summary for executives. When sprints run hot, that update either gets rushed or skipped entirely.",
        ],
      },
      {
        heading: "Setting Up Automated Weekly Digests",
        paragraphs: [
          "After connecting your organization's repositories via the RepoMind GitHub App, every push is summarized as it arrives. In the Reports workspace, Celery Beat or one-click generation synthesizes those commit analyses into Key Highlights, Bugs Fixed, Contributor Focus Areas, and Risk Alerts.",
        ],
      },
    ],
  },
  {
    slug: "what-is-code-impact-analysis-and-why-product-managers-need-it",
    title: "What Is Code Impact Analysis? A Plain-English Guide for Product Managers",
    description:
      "Understand how dependency-aware code impact analysis helps product and QA teams catch risky authentication, billing, and schema edits early.",
    category: "Risk Management",
    keywords: ["code impact analysis", "GitHub code impact analysis", "QA release prioritization"],
    publishedAt: "2026-12-15",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/repository-impact-analysis", label: "Explore Code Impact Analysis" },
    sections: [
      {
        heading: "Line Count Does Not Equal Business Risk",
        paragraphs: [
          "A 400-line CSS refactor rarely breaks customer checkout, whereas a 5-line edit inside token validation or webhook verification can lock out users or drop billing events. Code impact analysis evaluates *where* a change sits in the dependency graph and what business workflows rely on it.",
        ],
      },
      {
        heading: "Turning Risk Scores Into Smarter QA Checklists",
        paragraphs: [
          "By categorizing commits as low, medium, high, or critical risk alongside plain-English explanations, product managers know exactly which releases deserve extra staging verification before deployment.",
        ],
      },
    ],
  },
  {
    slug: "managing-external-software-agencies-with-verified-github-visibility",
    title: "Managing External Software Agencies With Verified GitHub Commit Visibility",
    description:
      "How startup founders working with outsourced agencies verify real weekly deliverables directly from GitHub without technical expertise.",
    category: "Founders",
    keywords: ["track outsourced developers GitHub", "agency software progress", "AI GitHub commit analyzer"],
    publishedAt: "2026-12-11",
    readTime: "6 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/github-commit-analyzer", label: "Explore GitHub Commit Analyzer" },
    sections: [
      {
        heading: "Moving Beyond Weekly Slide Decks",
        paragraphs: [
          "When working with external contractors or agencies, slide decks often report '80% complete' for weeks without concrete visibility. Connecting the project's GitHub repository lets founders verify real progress daily, what capabilities were actually added, which bugs were resolved, and which files changed.",
        ],
      },
    ],
  },
  {
    slug: "ast-code-indexing-vs-regex-search-for-ai-code-assistants",
    title: "AST Symbol Indexing vs. Regex Search: Why Structure Matters for Codebase AI",
    description:
      "Compare syntax-aware Tree-sitter AST symbol extraction against regex and naive text search when explaining multi-file code changes.",
    category: "AI Architecture",
    keywords: ["AI codebase understanding", "Tree-sitter AST parser", "code search architecture"],
    publishedAt: "2026-12-07",
    readTime: "7 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/codebase-intelligence", label: "Explore AI Codebase Intelligence" },
    sections: [
      {
        heading: "Why String Search Misses Architectural Meaning",
        paragraphs: [
          "Regex matching finds literal strings, not symbol boundaries or import relationships. Tree-sitter parses concrete syntax trees across Python, TypeScript, JavaScript, and Go so vector chunks preserve full function bodies, classes, interfaces, and module imports.",
        ],
      },
    ],
  },
  {
    slug: "how-to-audit-ai-generated-code-summaries-with-citations",
    title: "How to Audit AI Code Explanations Using Verifiable File and Line Citations",
    description:
      "Learn why citation-first AI summaries with commit SHAs and line spans eliminate guesswork for engineering and product teams.",
    category: "AI Evaluation",
    keywords: ["AI code change explanation", "verified commit evidence", "evidence-based AI reporting"],
    publishedAt: "2026-12-05",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/code-change-explainer", label: "Explore AI Code Change Explainer" },
    sections: [
      {
        heading: "Trust, Then Verify in One Click",
        paragraphs: [
          "Managers rarely want raw code cluttering their daily view, yet engineers need to verify any surprising claim immediately. Keeping expandable file_path, line_start–line_end, and commit SHA citations attached to every AI summary satisfies both audiences cleanly.",
        ],
      },
    ],
  },
  {
    slug: "preparing-your-github-organization-for-ai-repository-intelligence",
    title: "Checklist: Preparing Your GitHub Organization for AI Repository Intelligence",
    description:
      "A practical readiness checklist covering GitHub App scoping, branch hygiene, commit verification, and multi-tenant workspace setup.",
    category: "Tutorials",
    keywords: ["GitHub repository analyzer setup", "GitHub App installation checklist", "GitHub AI onboarding"],
    publishedAt: "2026-12-01",
    readTime: "5 min read",
    author: "RepoMind AI Team",
    relatedSolution: { href: "/github-commit-analyzer", label: "Explore GitHub Commit Analyzer" },
    sections: [
      {
        heading: "Four Steps Before Connecting Production Repos",
        paragraphs: [
          "First, decide which repositories belong in each organization workspace so Qdrant RAG context stays cleanly scoped. Second, install the RepoMind GitHub App with repository-level selection rather than blanket access. Third, verify commit authors use consistent GitHub-linked emails. Finally, review your first 15-day sync window inside Executive Overview.",
        ],
      },
    ],
  },
];

export function getTotalBlogPages(): number {
  return Math.max(1, Math.ceil(BLOG_POSTS.length / BLOG_POSTS_PER_PAGE));
}

export function getPaginatedBlogPosts(page: number): BlogPost[] {
  const start = (page - 1) * BLOG_POSTS_PER_PAGE;
  return BLOG_POSTS.slice(start, start + BLOG_POSTS_PER_PAGE);
}

export function getRelatedPosts(currentPost: BlogPost, limit = 3): BlogPost[] {
  const scored = BLOG_POSTS.filter((p) => p.slug !== currentPost.slug).map((post) => {
    let score = 0;
    if (post.category === currentPost.category) score += 3;
    const sharedKeywords = post.keywords.filter((k) =>
      currentPost.keywords.some((ck) => ck.toLowerCase() === k.toLowerCase())
    );
    score += sharedKeywords.length * 2;
    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.post);
}
