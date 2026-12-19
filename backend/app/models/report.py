import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class Report(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "reports"

    organization_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    repository_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("repositories.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    period_type: Mapped[str] = mapped_column(String(16), nullable=False, index=True)  # daily | weekly
    period_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    period_end: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    title: Mapped[str] = mapped_column(String(512), nullable=False)
    executive_summary: Mapped[str] = mapped_column(Text, nullable=False)
    highlights: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    bugs_fixed_summary: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    developer_contributions: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    risk_alerts: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    evidence_citations: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    commit_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
