import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.repository import EvidenceCitation


class ChatSessionCreate(BaseModel):
    repository_id: uuid.UUID | None = None
    title: str = Field(default="New Conversation", max_length=255)


class ChatMessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=4000)


class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    session_id: uuid.UUID
    role: str
    content: str
    evidence_citations: list[EvidenceCitation] = []
    created_at: datetime


class ChatSessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_id: uuid.UUID
    repository_id: uuid.UUID | None = None
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[ChatMessageOut] = []


class ReportGenerateRequest(BaseModel):
    repository_id: uuid.UUID | None = None
    period_type: str = Field(default="weekly", pattern="^(daily|weekly)$")


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_id: uuid.UUID
    repository_id: uuid.UUID | None = None
    period_type: str
    period_start: datetime
    period_end: datetime
    title: str
    executive_summary: str
    highlights: list[str]
    bugs_fixed_summary: list[str]
    developer_contributions: list[dict]
    risk_alerts: list[str]
    evidence_citations: list[EvidenceCitation]
    commit_count: int
    created_at: datetime
