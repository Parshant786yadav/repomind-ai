import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_org, get_current_user
from app.core.config import get_settings
from app.core.security import create_access_token, decrypt_secret
from app.db.session import get_db
from app.models.github import GitHubInstallation, Repository
from app.models.organization import Organization
from app.models.user import User
from app.schemas.repository import ConnectRepoRequest, RepositoryOut
from app.services.github.client import GitHubAppClient
from app.workers.dispatcher import dispatch_index_repository

router = APIRouter(prefix="/github", tags=["GitHub Integration"])


@router.get("/install-url")
async def get_github_app_install_url(
    org: Organization = Depends(get_current_org),
) -> dict[str, str]:
    """Return the GitHub App installation URL scoped to the current organization."""
    settings = get_settings()
    if not settings.GITHUB_APP_SLUG:
        raise HTTPException(status_code=503, detail="GITHUB_APP_SLUG is not configured")
    state_token = create_access_token(subject=f"install:{org.id}")
    url = f"https://github.com/apps/{settings.GITHUB_APP_SLUG}/installations/new?state={state_token}"
    return {"url": url}


@router.post("/installations/sync")
async def sync_installations(
    installation_id: int | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Sync GitHub App installations accessible to the current user into the organization."""
    if not current_user.encrypted_github_oauth_token:
        existing_org_insts = await db.execute(
            select(GitHubInstallation).where(GitHubInstallation.organization_id == org.id)
        )
        org_insts = existing_org_insts.scalars().all()
        if org_insts:
            return {
                "synced_installations": [
                    {"installation_id": i.installation_id, "account_login": i.account_login}
                    for i in org_insts
                ]
            }
        raise HTTPException(
            status_code=400,
            detail="Click 'Install GitHub App' first (or sign in with GitHub) to link your repositories.",
        )

    try:
        user_token = decrypt_secret(current_user.encrypted_github_oauth_token)
    except ValueError as exc:
        raise HTTPException(
            status_code=401,
            detail="Stored GitHub authorization expired or could not be decrypted. Please sign out and click 'Continue with GitHub' again.",
        ) from exc

    gh = GitHubAppClient()
    try:
        installations = await gh.list_user_installations(user_token)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"GitHub could not list installations ({exc}). Try signing out and clicking 'Continue with GitHub' again.",
        ) from exc

    synced = []
    for inst in installations:
        if installation_id is not None and inst["id"] != installation_id:
            continue
        existing = await db.execute(
            select(GitHubInstallation).where(GitHubInstallation.installation_id == inst["id"])
        )
        record = existing.scalar_one_or_none()
        account = inst.get("account") or {}
        if not record:
            record = GitHubInstallation(
                organization_id=org.id,
                installation_id=inst["id"],
                account_login=account.get("login", "unknown"),
                account_type=account.get("type", "Organization"),
                target_type=inst.get("repository_selection", "selected"),
                permissions=inst.get("permissions", {}),
            )
            db.add(record)
        else:
            record.account_login = account.get("login", record.account_login)
            record.permissions = inst.get("permissions", record.permissions)
        synced.append({"installation_id": inst["id"], "account_login": record.account_login})

    await db.commit()
    return {"synced_installations": synced}


@router.get("/installations")
async def list_org_installations(
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    result = await db.execute(
        select(GitHubInstallation).where(GitHubInstallation.organization_id == org.id)
    )
    items = result.scalars().all()
    return [
        {
            "id": str(i.id),
            "installation_id": i.installation_id,
            "account_login": i.account_login,
            "account_type": i.account_type,
            "target_type": i.target_type,
        }
        for i in items
    ]


@router.get("/installations/{installation_id}/repos")
async def list_available_github_repos(
    installation_id: int,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    """List public & private repositories accessible under a verified org installation."""
    result = await db.execute(
        select(GitHubInstallation).where(
            GitHubInstallation.organization_id == org.id,
            GitHubInstallation.installation_id == installation_id,
        )
    )
    inst = result.scalar_one_or_none()
    if not inst:
        raise HTTPException(status_code=404, detail="GitHub installation not found for this organization")

    gh = GitHubAppClient()
    repos = await gh.list_installation_repos(installation_id)
    return [
        {
            "github_repo_id": r["id"],
            "full_name": r["full_name"],
            "name": r["name"],
            "owner_login": r["owner"]["login"],
            "is_private": r["private"],
            "default_branch": r.get("default_branch", "main"),
            "description": r.get("description"),
            "primary_language": r.get("language"),
            "html_url": r["html_url"],
        }
        for r in repos
    ]


@router.post("/connect", response_model=RepositoryOut, status_code=status.HTTP_201_CREATED)
async def connect_repository(
    payload: ConnectRepoRequest,
    org: Organization = Depends(get_current_org),
    db: AsyncSession = Depends(get_db),
) -> RepositoryOut:
    """Connect a GitHub repository to the organization and start AST + RAG indexing."""
    inst_result = await db.execute(
        select(GitHubInstallation).where(
            GitHubInstallation.organization_id == org.id,
            GitHubInstallation.installation_id == payload.installation_id,
        )
    )
    inst = inst_result.scalar_one_or_none()
    if not inst:
        raise HTTPException(status_code=404, detail="GitHub installation not found for this organization")

    existing_result = await db.execute(
        select(Repository).where(
            Repository.organization_id == org.id,
            Repository.github_repo_id == payload.github_repo_id,
        )
    )
    repo = existing_result.scalar_one_or_none()
    if repo:
        repo.is_active = True
        repo.installation_id = inst.id
        repo.default_branch = payload.default_branch
    else:
        repo = Repository(
            organization_id=org.id,
            installation_id=inst.id,
            github_repo_id=payload.github_repo_id,
            full_name=payload.full_name,
            name=payload.name,
            owner_login=payload.owner_login,
            is_private=payload.is_private,
            default_branch=payload.default_branch,
            description=payload.description,
            primary_language=payload.primary_language,
            html_url=payload.html_url,
            index_status="pending",
        )
        db.add(repo)

    await db.commit()
    await db.refresh(repo)

    # Dispatch background AST + Qdrant indexing + initial commit sync (Celery or thread fallback)
    dispatch_index_repository(str(repo.id), True)
    return RepositoryOut.model_validate(repo)
