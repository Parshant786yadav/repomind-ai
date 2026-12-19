import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://repostory.ai").replace(/\/+$/, "");
export const SITE_NAME = "Repostory";
export const DEFAULT_OG_IMAGE = "/images/og-repostory.png";

export function absoluteUrl(path: string): string {
  if (!path || path === "/") {
    return `${SITE_URL}/`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export interface PageMetadataOptions {
  title: string | { absolute: string };
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image = DEFAULT_OG_IMAGE,
  imageAlt = "Repostory: Plain-English GitHub Commit Analyzer and Repository Intelligence",
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const resolvedTitle = typeof title === "string" ? title : title.absolute;
  const fullTitle =
    typeof title === "string" && !title.includes(SITE_NAME) ? `${title} | ${SITE_NAME}` : resolvedTitle;
  const pageUrl = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: path,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      locale: "en_US",
      url: pageUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime: modifiedTime || publishedTime,
            authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/og-repostory.png`,
      width: 1200,
      height: 630,
    },
    description:
      "AI-powered GitHub repository intelligence platform translating commits, code diffs, and repository architecture into plain-English business reporting with verifiable file and line evidence.",
    email: "support@repostory.ai",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@repostory.ai",
      url: `${SITE_URL}/contact`,
      availableLanguage: ["English"],
    },
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    description:
      "AI GitHub commit analyzer and repository intelligence platform for non-technical managers, founders, and engineering leaders.",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: "en-US",
  };
}

export function buildSoftwareApplicationJsonLd(overrides?: {
  name?: string;
  description?: string;
  url?: string;
  screenshot?: string;
  featureList?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: overrides?.name || SITE_NAME,
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "AI GitHub Repository Intelligence & Commit Analysis",
    operatingSystem: "Web",
    url: overrides?.url || `${SITE_URL}/`,
    screenshot: overrides?.screenshot || `${SITE_URL}/images/repostory-dashboard-overview.png`,
    description:
      overrides?.description ||
      "Repostory automatically analyzes GitHub commits and code pushes using Tree-sitter AST parsing, Qdrant vector RAG, and LangGraph to explain code changes in plain business English with verifiable evidence citations.",
    featureList: overrides?.featureList || [
      "Real-time GitHub App OAuth and HMAC-SHA256 webhook commit ingestion",
      "Plain-English code change explanations and business impact summaries",
      "Tree-sitter AST parsing for Python, TypeScript, TSX, JavaScript, and Go",
      "Organization-isolated Qdrant vector RAG codebase intelligence",
      "Developer contribution charts and verified GitHub commit attribution",
      "Four-tier commit risk scoring (low, medium, high, critical)",
      "Executive AI chat and automated daily/weekly activity reports",
      "Langfuse evidence grounding verification",
    ],
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: "Free workspace onboarding with scoped GitHub App connection",
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  publishedAt: string;
  modifiedAt?: string;
  author: string;
  category?: string;
  keywords?: string[];
  image?: string;
  type?: "Article" | "TechArticle";
}) {
  return {
    "@context": "https://schema.org",
    "@type": opts.type || "Article",
    headline: opts.title,
    description: opts.description,
    url: absoluteUrl(opts.path),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(opts.path),
    },
    image: [absoluteUrl(opts.image || DEFAULT_OG_IMAGE)],
    datePublished: opts.publishedAt,
    dateModified: opts.modifiedAt || opts.publishedAt,
    author: {
      "@type": "Organization",
      name: opts.author,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    ...(opts.category ? { articleSection: opts.category } : {}),
    ...(opts.keywords && opts.keywords.length > 0 ? { keywords: opts.keywords.join(", ") } : {}),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  steps: Array<{ name: string; text: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    step: opts.steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
