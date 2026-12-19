import uuid
from datetime import datetime

from sqlalchemy import BigInteger, Boolean, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class DeveloperIdentity(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "developer_identities"
    __table_args__ = (UniqueConstraint("organization_id", "github_login", name="uq_org_dev_login"),)

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    github_user_id: Mapped[int | None] = mapped_column(BigInteger, nullable=True, index=True)
    github_login: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    display_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    commits = relationship("Commit", back_populates="developer")


class Commit(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "commits"
    __table_args__ = (UniqueConstraint("repository_id", "sha", name="uq_repo_commit_sha"),)

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    repository_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("repositories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    developer_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("developer_identities.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    sha: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    branch: Mapped[str] = mapped_column(String(255), default="main", nullable=False)
    html_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)

    author_name: Mapped[str] = mapped_column(String(255), nullable=False)
    author_email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    author_github_login: Mapped[str | None] = mapped_column(String(255), nullable=True, index=True)
    verified_signature: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    committed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)

    files_changed: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    additions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    deletions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    raw_diff_excerpt: Mapped[str | None] = mapped_column(Text, nullable=True)

    analysis_status: Mapped[str] = mapped_column(String(32), default="pending", nullable=False, index=True)
    analysis_error: Mapped[str | None] = mapped_column(Text, nullable=True)

    repository = relationship("Repository", back_populates="commits")
    developer = relationship("DeveloperIdentity", back_populates="commits")
    analysis = relationship("CommitAnalysis", back_populates="commit", uselist=False, cascade="all, delete-orphan")


class CommitAnalysis(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "commit_analyses"

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    commit_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("commits.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    plain_english_summary: Mapped[str] = mapped_column(Text, nullable=False)
    features_added: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    features_modified: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    bugs_fixed: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    business_impact: Mapped[str] = mapped_column(Text, nullable=False)
    risk_level: Mapped[str] = mapped_column(String(32), default="low", nullable=False)
    developer_focus: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Evidence citations: [{commit_sha, file_path, line_start, line_end, snippet_summary}]
    evidence_citations: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)

    model_used: Mapped[str] = mapped_column(String(100), nullable=False)
    langfuse_trace_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    evaluation_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    commit = relationship("Commit", back_populates="analysis")


class CodeChunk(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "code_chunks"

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    repository_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("repositories.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    file_path: Mapped[str] = mapped_column(String(1024), index=True, nullable=False)
    language: Mapped[str] = mapped_column(String(64), nullable=False)
    symbol_name: Mapped[str] = mapped_column(String(255), nullable=False)
    symbol_type: Mapped[str] = mapped_column(String(64), nullable=False)
    line_start: Mapped[int] = mapped_column(Integer, nullable=False)
    line_end: Mapped[int] = mapped_column(Integer, nullable=False)
    imports: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    qdrant_point_id: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    content_hash: Mapped[str] = mapped_column(String(64), nullable=False)

    repository = relationship("Repository", back_populates="code_chunks")
