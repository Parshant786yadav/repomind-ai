import re
import secrets
import uuid
from urllib.parse import urlencode

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    encrypt_secret,
    hash_password,
    verify_password,
)
from app.db.session import get_db
from app.models.organization import Organization, OrgMembership
from app.models.user import User
from app.schemas.auth import LoginRequest, OrganizationOut, RegisterRequest, TokenResponse, UserOut
from app.services.github.client import GitHubAppClient

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return f"{slug or 'org'}-{secrets.token_hex(3)}"


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    existing = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = User(
        email=payload.email.lower(),
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
    )
    db.add(user)
    await db.flush()

    org = Organization(name=payload.organization_name, slug=_slugify(payload.organization_name))
    db.add(org)
    await db.flush()

    db.add(OrgMembership(user_id=user.id, organization_id=org.id, role="owner"))
    await db.commit()

    token = create_access_token(subject=str(user.id))
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(subject=str(user.id))
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserOut)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserOut:
    rows = await db.execute(
        select(Organization, OrgMembership.role)
        .join(OrgMembership, OrgMembership.organization_id == Organization.id)
        .where(OrgMembership.user_id == current_user.id)
    )
    orgs = [
        OrganizationOut(id=org.id, name=org.name, slug=org.slug, plan=org.plan, role=role)
        for org, role in rows.all()
    ]
    return UserOut(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        avatar_url=current_user.avatar_url,
        github_login=current_user.github_login,
        is_active=current_user.is_active,
        created_at=current_user.created_at,
        organizations=orgs,
    )


@router.get("/github/login")
async def github_oauth_login() -> dict[str, str]:
    """Return the GitHub OAuth authorization URL with signed CSRF state."""
    settings = get_settings()
    if not settings.GITHUB_CLIENT_ID:
        raise HTTPException(status_code=503, detail="GitHub OAuth is not configured")

    state_token = create_access_token(subject=f"oauth:{uuid.uuid4()}")
    params = urlencode(
        {
            "client_id": settings.GITHUB_CLIENT_ID,
            "redirect_uri": f"{settings.BACKEND_URL}{settings.API_V1_PREFIX}/auth/github/callback",
            "state": state_token,
            "scope": "read:user user:email",
        }
    )
    return {"url": f"https://github.com/login/oauth/authorize?{params}"}


@router.get("/github/callback")
async def github_oauth_callback(
    code: str | None = Query(default=None),
    state: str | None = Query(default=None),
    installation_id: int | None = Query(default=None),
    setup_action: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> RedirectResponse:
    """Handle GitHub OAuth login and GitHub App installation callbacks."""
    settings = get_settings()
    install_org_id: uuid.UUID | None = None

    if state:
        try:
            decoded = decode_access_token(state)
            sub = str(decoded.get("sub", ""))
            if sub.startswith("install:"):
                install_org_id = uuid.UUID(sub.split(":", 1)[1])
            elif not sub.startswith("oauth:"):
                raise ValueError("Invalid OAuth state")
        except Exception as exc:
            # Support raw org UUID state when GitHub returns from App installation
            if installation_id is not None:
                try:
                    install_org_id = uuid.UUID(state)
                except ValueError as inner_exc:
                    raise HTTPException(status_code=400, detail="Invalid or expired OAuth state") from inner_exc
            else:
                raise HTTPException(status_code=400, detail="Invalid or expired OAuth state") from exc
    elif installation_id is None:
        raise HTTPException(status_code=400, detail="Missing OAuth state")

    if not code:
        if install_org_id and installation_id:
            from app.models.github import GitHubInstallation

            gh_client = GitHubAppClient()
            try:
                inst_data = await gh_client.get_installation(installation_id)
                account = inst_data.get("account") or {}
                existing_inst = await db.execute(
                    select(GitHubInstallation).where(GitHubInstallation.installation_id == installation_id)
                )
                inst_record = existing_inst.scalar_one_or_none()
                if not inst_record:
                    inst_record = GitHubInstallation(
                        organization_id=install_org_id,
                        installation_id=installation_id,
                        account_login=account.get("login", "unknown"),
                        account_type=account.get("type", "User"),
                        target_type=inst_data.get("repository_selection", "selected"),
                        permissions=inst_data.get("permissions", {}),
                    )
                    db.add(inst_record)
                else:
                    inst_record.organization_id = install_org_id
                    inst_record.account_login = account.get("login", inst_record.account_login)
                    inst_record.permissions = inst_data.get("permissions", inst_record.permissions)
                await db.commit()
            except Exception:
                await db.rollback()
            return RedirectResponse(
                url=f"{settings.FRONTEND_URL}/dashboard/repositories?installed=true&installation_id={installation_id}"
            )
        raise HTTPException(status_code=400, detail="Missing OAuth code")

    gh_client = GitHubAppClient()
    gh_token = await gh_client.exchange_oauth_code(code)
    gh_user = await gh_client.get_authenticated_user(gh_token)

    gh_id = gh_user["id"]
    gh_login = gh_user["login"]
    email = (gh_user.get("email") or f"{gh_login}@users.noreply.github.com").lower()

    result = await db.execute(select(User).where(User.github_user_id == gh_id))
    user = result.scalar_one_or_none()
    if not user:
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()

    encrypted_token = encrypt_secret(gh_token)
    if not user:
        user = User(
            email=email,
            full_name=gh_user.get("name") or gh_login,
            avatar_url=gh_user.get("avatar_url"),
            github_user_id=gh_id,
            github_login=gh_login,
            encrypted_github_oauth_token=encrypted_token,
        )
        db.add(user)
        await db.flush()

        org = Organization(name=f"{gh_login}'s Workspace", slug=_slugify(gh_login))
        db.add(org)
        await db.flush()
        db.add(OrgMembership(user_id=user.id, organization_id=org.id, role="owner"))
    else:
        user.github_user_id = gh_id
        user.github_login = gh_login
        user.avatar_url = gh_user.get("avatar_url") or user.avatar_url
        user.encrypted_github_oauth_token = encrypted_token

    if install_org_id and installation_id:
        from app.models.github import GitHubInstallation

        installations = await gh_client.list_user_installations(gh_token)
        matched = next((i for i in installations if i["id"] == installation_id), None)
        existing_inst = await db.execute(
            select(GitHubInstallation).where(GitHubInstallation.installation_id == installation_id)
        )
        inst_record = existing_inst.scalar_one_or_none()
        account = (matched or {}).get("account") or {}
        if not inst_record:
            inst_record = GitHubInstallation(
                organization_id=install_org_id,
                installation_id=installation_id,
                account_login=account.get("login", gh_login),
                account_type=account.get("type", "User"),
                target_type=(matched or {}).get("repository_selection", "selected"),
                permissions=(matched or {}).get("permissions", {}),
            )
            db.add(inst_record)
        else:
            inst_record.organization_id = install_org_id
            inst_record.account_login = account.get("login", inst_record.account_login)

        await db.commit()
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/dashboard/repositories?installed=true&installation_id={installation_id}"
        )

    await db.commit()
    jwt_token = create_access_token(subject=str(user.id))
    return RedirectResponse(url=f"{settings.FRONTEND_URL}/auth/callback?token={jwt_token}")
