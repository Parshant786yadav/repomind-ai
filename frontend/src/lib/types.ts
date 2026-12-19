export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  github_login?: string | null;
  organizations: Organization[];
}

export interface EvidenceCitation {
  commit_sha?: string | null;
  file_path: string;
  line_start?: number | null;
  line_end?: number | null;
  snippet_summary: string;
}

export interface Repository {
  id: string;
  organization_id: string;
  github_repo_id: number;
  full_name: string;
  name: string;
  owner_login: string;
  is_private: boolean;
  default_branch: string;
  description?: string | null;
  primary_language?: string | null;
  html_url: string;
  is_active: boolean;
  index_status: "pending" | "indexing" | "indexed" | "paused" | "failed";
  index_error?: string | null;
  last_indexed_at?: string | null;
  total_files: number;
  total_symbols: number;
}

export interface CommitAnalysis {
  id: string;
  plain_english_summary: string;
  features_added: string[];
  features_modified: string[];
  bugs_fixed: string[];
  business_impact: string;
  risk_level: "low" | "medium" | "high" | "critical";
  developer_focus?: string | null;
  evidence_citations: EvidenceCitation[];
  model_used: string;
  evaluation_score?: number | null;
  created_at: string;
}

export interface CommitItem {
  id: string;
  repository_id: string;
  repository_name?: string | null;
  sha: string;
  message: string;
  branch: string;
  html_url?: string | null;
  author_name: string;
  author_email?: string | null;
  author_github_login?: string | null;
  verified_signature: boolean;
  committed_at: string;
  files_changed: string[];
  additions: number;
  deletions: number;
  analysis_status: string;
  analysis?: CommitAnalysis | null;
}

export interface DeveloperActivity {
  id: string;
  github_login: string;
  display_name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  is_verified: boolean;
  commit_count: number;
  additions: number;
  deletions: number;
  recent_focus: string[];
  last_active_at?: string | null;
}

export interface DashboardOverview {
  organization: { id: string; name: string; plan: string };
  total_repositories: number;
  total_commits: number;
  analyzed_commits: number;
  active_developers: number;
  high_risk_alerts: number;
}

export interface ExecutiveDeveloperSummary {
  author_name: string;
  github_login?: string | null;
  is_verified: boolean;
  commit_count: number;
  additions: number;
  deletions: number;
  focus_areas: string[];
  summary: string;
}

export interface ExecutiveSummaryResponse {
  total_commits: number;
  active_developers: number;
  overall_summary: {
    summary: string;
    business_impact: string;
    risk_level: "low" | "medium" | "high" | "critical";
    features_added: string[];
    bugs_fixed: string[];
  } | null;
  developer_summaries: ExecutiveDeveloperSummary[];
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  evidence_citations: EvidenceCitation[];
  created_at: string;
}

export interface ChatSession {
  id: string;
  organization_id: string;
  repository_id?: string | null;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface ActivityReport {
  id: string;
  organization_id: string;
  repository_id?: string | null;
  period_type: "daily" | "weekly";
  period_start: string;
  period_end: string;
  title: string;
  executive_summary: string;
  highlights: string[];
  bugs_fixed_summary: string[];
  developer_contributions: Array<{
    developer: string;
    commits: number;
    focus_areas: string[];
  }>;
  risk_alerts: string[];
  evidence_citations: EvidenceCitation[];
  commit_count: number;
  created_at: string;
}
