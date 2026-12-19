import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_org, get_current_user
from app.db.session import get_db
from app.models.chat import ChatMessage, ChatSession
from app.models.organization import Organization
from app.models.user import User
from app.schemas.chat_report import (
    ChatMessageCreate,
    ChatMessageOut,
    ChatSessionCreate,
    ChatSessionOut,
)
from app.services.ai.chat_graph import run_manager_chat

router = APIRouter(prefix="/chat", tags=["Manager AI Chat"])


@router.get("/sessions", response_model=list[ChatSessionOut])
async def list_chat_sessions(
    current_user: User = Depends(get_current_user),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[ChatSessionOut]:
    result = await db.execute(
        select(ChatSession)
        .options(selectinload(ChatSession.messages))
        .where(
            ChatSession.organization_id == org.id,
            ChatSession.user_id == current_user.id,
        )
        .order_by(desc(ChatSession.updated_at))
        .limit(30)
    )
    return [ChatSessionOut.model_validate(s) for s in result.scalars().all()]


@router.post("/sessions", response_model=ChatSessionOut, status_code=status.HTTP_201_CREATED)
async def create_chat_session(
    payload: ChatSessionCreate,
    current_user: User = Depends(get_current_user),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> ChatSessionOut:
    session = ChatSession(
        organization_id=org.id,
        user_id=current_user.id,
        repository_id=payload.repository_id,
        title=payload.title,
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return ChatSessionOut(
        id=session.id,
        organization_id=session.organization_id,
        repository_id=session.repository_id,
        title=session.title,
        created_at=session.created_at,
        updated_at=session.updated_at,
        messages=[],
    )


@router.get("/sessions/{session_id}", response_model=ChatSessionOut)
async def get_chat_session(
    session_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> ChatSessionOut:
    result = await db.execute(
        select(ChatSession)
        .options(selectinload(ChatSession.messages))
        .where(
            ChatSession.id == session_id,
            ChatSession.organization_id == org.id,
            ChatSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")
    return ChatSessionOut.model_validate(session)


@router.post("/sessions/{session_id}/messages", response_model=ChatMessageOut)
async def send_chat_message(
    session_id: uuid.UUID,
    payload: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> ChatMessageOut:
    result = await db.execute(
        select(ChatSession)
        .options(selectinload(ChatSession.messages))
        .where(
            ChatSession.id == session_id,
            ChatSession.organization_id == org.id,
            ChatSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Chat session not found")

    user_msg = ChatMessage(
        session_id=session.id,
        role="user",
        content=payload.content,
        evidence_citations=[],
    )
    db.add(user_msg)
    if len(session.messages) == 0:
        session.title = payload.content[:80]
    await db.flush()

    history = [{"role": m.role, "content": m.content} for m in session.messages]
    answer, citations, trace_id = await run_manager_chat(
        db=db,
        organization_id=org.id,
        question=payload.content,
        chat_history=history,
        repository_id=session.repository_id,
    )

    assistant_msg = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=answer,
        evidence_citations=citations,
        langfuse_trace_id=trace_id,
    )
    db.add(assistant_msg)
    await db.commit()
    await db.refresh(assistant_msg)
    return ChatMessageOut.model_validate(assistant_msg)
