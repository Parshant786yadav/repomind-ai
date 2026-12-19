import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_org
from app.db.session import SyncSessionLocal, get_db
from app.models.organization import Organization
from app.models.report import Report
from app.schemas.chat_report import ReportGenerateRequest, ReportOut
from app.services.ai.report_generator import generate_activity_report

router = APIRouter(prefix="/reports", tags=["Activity Reports"])


@router.get("", response_model=list[ReportOut])
async def list_reports(
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[ReportOut]:
    result = await db.execute(
        select(Report)
        .where(Report.organization_id == org.id)
        .order_by(desc(Report.created_at))
        .limit(30)
    )
    return [ReportOut.model_validate(r) for r in result.scalars().all()]


@router.post("/generate", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
async def generate_report_on_demand(
    payload: ReportGenerateRequest,
    org: Organization = Depends(get_current_org),
) -> ReportOut:
    with SyncSessionLocal() as sync_db:
        report = generate_activity_report(
            db=sync_db,
            organization_id=org.id,
            period_type=payload.period_type,
            repository_id=payload.repository_id,
        )
        return ReportOut.model_validate(report)


@router.get("/{report_id}", response_model=ReportOut)
async def get_report(
    report_id: uuid.UUID,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> ReportOut:
    result = await db.execute(
        select(Report).where(Report.id == report_id, Report.organization_id == org.id)
    )
    report = result.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return ReportOut.model_validate(report)
