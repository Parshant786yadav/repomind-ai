import uuid
from datetime import datetime

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_org
from app.core.config import get_settings
from app.db.session import get_db
from app.models.commit import Commit, CommitAnalysis, DeveloperIdentity
from app.models.github import Repository
from app.models.organization import Organization
from app.schemas.repository import RepositoryOut
from app.workers.tasks import index_repository_task

router = APIRouter(prefix="/repositories", tags=["Repositories"])


@router.get("", response_model=list[RepositoryOut])
async def list_repositories(
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[RepositoryOut]:
    result = await db.execute(
        select(Repository)
        .where(Repository.organization_id == org.id, Repository.is_active.is_(True))
        .order_by(desc(Repository.created_at))
    )
    return [RepositoryOut.model_validate(r) for r in result.scalars().all()]


@router.get("/overview")
async def get_dashboard_overview(
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Return high-level executive KPIs for the organization dashboard."""
    repo_count = await db.scalar(
        select(func.count(Repository.id)).where(
            Repository.organization_id == org.id, Repository.is_active.is_(True)
        )
    )

    commit_filters = [Commit.organization_id == org.id]
    if start_date is not None:
        commit_filters.append(Commit.committed_at >= start_date)
    if end_date is not None:
        commit_filters.append(Commit.committed_at <= end_date)

    commit_count = await db.scalar(select(func.count(Commit.id)).where(*commit_filters))
    analyzed_count = await db.scalar(
        select(func.count(CommitAnalysis.id))
        .join(Commit, Commit.id == CommitAnalysis.commit_id)
        .where(*commit_filters)
    )
    developer_count = await db.scalar(
        select(func.count(func.distinct(Commit.developer_id))).where(
            *commit_filters, Commit.developer_id.is_not(None)
        )
    )
    high_risk_count = await db.scalar(
        select(func.count(CommitAnalysis.id))
        .join(Commit, Commit.id == CommitAnalysis.commit_id)
        .where(
            *commit_filters,
            CommitAnalysis.risk_level.in_(["high", "critical"]),
        )
    )

    return {
        "organization": {"id": str(org.id), "name": org.name, "plan": org.plan},
        "total_repositories": repo_count or 0,
        "total_commits": commit_count or 0,
        "analyzed_commits": analyzed_count or 0,
        "active_developers": developer_count or 0,
        "high_risk_alerts": high_risk_count or 0,
    }


@router.get("/{repository_id}", response_model=RepositoryOut)
async def get_repository(
    repository_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> RepositoryOut:
    result = await db.execute(
        select(Repository).where(
            Repository.id == repository_id,
            Repository.organization_id == org.id,
        )
    )
    repo = result.scalar_one_or_none()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    return RepositoryOut.model_validate(repo)


@router.post("/{repository_id}/reindex", status_code=status.HTTP_202_ACCEPTED)
async def trigger_reindex(
    repository_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    result = await db.execute(
        select(Repository).where(
            Repository.id == repository_id,
            Repository.organization_id == org.id,
        )
    )
    repo = result.scalar_one_or_none()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")

    r = aioredis.from_url(get_settings().REDIS_URL)
    try:
        await r.delete(f"repomind:stop_import:{repo.id}")
    finally:
        await r.aclose()

    repo.index_status = "pending"
    await db.commit()
    index_repository_task.delay(str(repo.id), True)
    return {"status": "queued", "repository_id": str(repo.id)}


@router.post("/{repository_id}/stop-import", status_code=status.HTTP_200_OK)
async def stop_historical_import(
    repository_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Stop ongoing historical commit import while keeping future push webhooks active."""
    result = await db.execute(
        select(Repository).where(
            Repository.id == repository_id,
            Repository.organization_id == org.id,
        )
    )
    repo = result.scalar_one_or_none()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")

    r = aioredis.from_url(get_settings().REDIS_URL)
    try:
        await r.setex(f"repomind:stop_import:{repo.id}", 3600, "1")
    finally:
        await r.aclose()

    repo.index_status = "paused"
    await db.commit()
    return {
        "status": "stopped",
        "message": "Historical import stopped. Future GitHub push commits will continue automatically.",
    }


@router.delete("/{repository_id}", status_code=status.HTTP_204_NO_CONTENT)
async def disconnect_repository(
    repository_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> None:
    result = await db.execute(
        select(Repository).where(
            Repository.id == repository_id,
            Repository.organization_id == org.id,
        )
    )
    repo = result.scalar_one_or_none()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    repo.is_active = False
    await db.commit()
