import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EvidenceCitation(BaseModel):
    commit_sha: str | None = None
    file_path: str
    line_start: int | None = None
    line_end: int | None = None
    snippet_summary: str


class RepositoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_id: uuid.UUID
    github_repo_id: int
    full_name: str
    name: str
    owner_login: str
    is_private: bool
    default_branch: str
    description: str | None = None
    primary_language: str | None = None
    html_url: str
    is_active: bool
    index_status: str
    index_error: str | None = None
    last_indexed_at: datetime | None = None
    indexed_commit_sha: str | None = None
    total_files: int
    total_symbols: int
    created_at: datetime


class ConnectRepoRequest(BaseModel):
    installation_id: int
    github_repo_id: int
    full_name: str
    name: str
    owner_login: str
    is_private: bool = True
    default_branch: str = "main"
    description: str | None = None
    primary_language: str | None = None
    html_url: str


class CommitAnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    plain_english_summary: str
    features_added: list[str]
    features_modified: list[str]
    bugs_fixed: list[str]
    business_impact: str
    risk_level: str
    developer_focus: str | None = None
    evidence_citations: list[EvidenceCitation]
    model_used: str
    evaluation_score: float | None = None
    created_at: datetime


class CommitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    repository_id: uuid.UUID
    repository_name: str | None = None
    sha: str
    message: str
    branch: str
    html_url: str | None = None
    author_name: str
    author_email: str | None = None
    author_github_login: str | None = None
    verified_signature: bool
    committed_at: datetime
    files_changed: list[str]
    additions: int
    deletions: int
    analysis_status: str
    analysis: CommitAnalysisOut | None = None


class DeveloperActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    github_login: str
    display_name: str | None = None
    email: str | None = None
    avatar_url: str | None = None
    is_verified: bool
    commit_count: int = 0
    additions: int = 0
    deletions: int = 0
    recent_focus: list[str] = []
    last_active_at: datetime | None = None
