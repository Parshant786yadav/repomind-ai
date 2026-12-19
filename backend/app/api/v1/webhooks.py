from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import get_logger
from app.core.security import verify_github_webhook_signature
from app.db.session import get_db
from app.models.github import GitHubInstallation, Repository, WebhookDelivery
from app.workers.tasks import process_push_event_task

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])
logger = get_logger(__name__)


@router.post("/github", status_code=status.HTTP_202_ACCEPTED)
async def github_webhook(
    request: Request,
    x_github_event: str = Header(..., alias="X-GitHub-Event"),
    x_github_delivery: str = Header(..., alias="X-GitHub-Delivery"),
    x_hub_signature_256: str | None = Header(default=None, alias="X-Hub-Signature-256"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Receive, verify, deduplicate, and dispatch GitHub App webhook events."""
    raw_body = await request.body()
    if not verify_github_webhook_signature(raw_body, x_hub_signature_256):
        logger.warning("github_webhook_invalid_signature", delivery_id=x_github_delivery)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook signature")

    # Idempotency check
    existing_delivery = await db.execute(
        select(WebhookDelivery).where(WebhookDelivery.delivery_id == x_github_delivery)
    )
    if existing_delivery.scalar_one_or_none():
        return {"status": "duplicate_ignored", "delivery_id": x_github_delivery}

    payload = await request.json()
    installation_id = (payload.get("installation") or {}).get("id")
    repo_full_name = (payload.get("repository") or {}).get("full_name")

    delivery = WebhookDelivery(
        delivery_id=x_github_delivery,
        event_type=x_github_event,
        installation_id=installation_id,
        repository_full_name=repo_full_name,
        status="received",
        payload_summary={"action": payload.get("action"), "ref": payload.get("ref")},
    )
    db.add(delivery)
    await db.flush()

    try:
        if x_github_event == "push":
            await _handle_push_event(db, payload)
        elif x_github_event == "installation":
            await _handle_installation_event(db, payload)
        delivery.status = "dispatched"
    except Exception as exc:
        logger.exception("webhook_processing_error", delivery_id=x_github_delivery, error=str(exc))
        delivery.status = "failed"
        delivery.error_message = str(exc)[:1000]

    await db.commit()
    return {"status": delivery.status, "delivery_id": x_github_delivery}


async def _handle_push_event(db: AsyncSession, payload: dict) -> None:
    repo_data = payload.get("repository") or {}
    github_repo_id = repo_data.get("id")
    if not github_repo_id:
        return

    ref = payload.get("ref", "")
    branch = ref.replace("refs/heads/", "") if ref.startswith("refs/heads/") else ref
    commits = payload.get("commits") or []
    commit_shas = [c["id"] for c in commits if "id" in c]

    changed_files: set[str] = set()
    for c in commits:
        changed_files.update(c.get("added") or [])
        changed_files.update(c.get("modified") or [])

    if not commit_shas:
        return

    result = await db.execute(
        select(Repository).where(
            Repository.github_repo_id == github_repo_id,
            Repository.is_active.is_(True),
        )
    )
    repos = result.scalars().all()
    for repo in repos:
        process_push_event_task.delay(
            str(repo.id),
            branch,
            commit_shas,
            sorted(changed_files),
        )


async def _handle_installation_event(db: AsyncSession, payload: dict) -> None:
    action = payload.get("action")
    inst_data = payload.get("installation") or {}
    inst_id = inst_data.get("id")
    if not inst_id:
        return

    result = await db.execute(
        select(GitHubInstallation).where(GitHubInstallation.installation_id == inst_id)
    )
    record = result.scalar_one_or_none()
    if not record:
        return

    if action == "suspend":
        record.suspended_at = datetime.now(timezone.utc)
    elif action == "unsuspend":
        record.suspended_at = None
    elif action == "deleted":
        await db.delete(record)
