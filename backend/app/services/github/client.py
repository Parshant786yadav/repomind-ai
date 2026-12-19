import time
from datetime import datetime
from typing import Any

import httpx
import jwt

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

GITHUB_API_BASE = "https://api.github.com"
GITHUB_OAUTH_BASE = "https://github.com/login/oauth"


class GitHubAppClient:
    """Client for GitHub App authentication, OAuth, and REST API operations."""

    def __init__(self) -> None:
        self.settings = get_settings()

    def create_app_jwt(self) -> str:
        """Create a short-lived RS256 JWT signed with the GitHub App private key."""
        private_key = self.settings.get_github_private_key()
        if not private_key or not self.settings.GITHUB_APP_ID:
            raise ValueError("GITHUB_APP_ID and GITHUB_PRIVATE_KEY must be configured")

        now = int(time.time())
        payload = {
            "iat": now - 60,
            "exp": now + (9 * 60),  # 9 minutes (GitHub max is 10m)
            "iss": str(self.settings.GITHUB_APP_ID),
        }
        return jwt.encode(payload, private_key, algorithm="RS256")

    async def get_installation(self, installation_id: int) -> dict[str, Any]:
        """Fetch GitHub App installation metadata using the App JWT."""
        app_jwt = self.create_app_jwt()
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.get(
                f"{GITHUB_API_BASE}/app/installations/{installation_id}",
                headers={
                    "Authorization": f"Bearer {app_jwt}",
                    "Accept": "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            )
            resp.raise_for_status()
            return resp.json()

    async def get_installation_token(self, installation_id: int) -> str:
        """Exchange App JWT for a scoped installation access token."""
        app_jwt = self.create_app_jwt()
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"{GITHUB_API_BASE}/app/installations/{installation_id}/access_tokens",
                headers={
                    "Authorization": f"Bearer {app_jwt}",
                    "Accept": "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            )
            resp.raise_for_status()
            return resp.json()["token"]

    def get_installation_token_sync(self, installation_id: int) -> str:
        """Synchronous version for Celery workers."""
        app_jwt = self.create_app_jwt()
        with httpx.Client(timeout=20.0) as client:
            resp = client.post(
                f"{GITHUB_API_BASE}/app/installations/{installation_id}/access_tokens",
                headers={
                    "Authorization": f"Bearer {app_jwt}",
                    "Accept": "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
            )
            resp.raise_for_status()
            return resp.json()["token"]

    async def exchange_oauth_code(self, code: str) -> str:
        """Exchange a GitHub OAuth authorization code for a user access token."""
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"{GITHUB_OAUTH_BASE}/access_token",
                headers={"Accept": "application/json"},
                data={
                    "client_id": self.settings.GITHUB_CLIENT_ID,
                    "client_secret": self.settings.GITHUB_CLIENT_SECRET,
                    "code": code,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            if "error" in data:
                raise ValueError(f"GitHub OAuth error: {data.get('error_description', data['error'])}")
            return data["access_token"]

    async def get_authenticated_user(self, user_token: str) -> dict[str, Any]:
        """Fetch the authenticated GitHub user's profile and primary verified email."""
        headers = {
            "Authorization": f"Bearer {user_token}",
            "Accept": "application/vnd.github+json",
        }
        async with httpx.AsyncClient(timeout=20.0) as client:
            user_resp = await client.get(f"{GITHUB_API_BASE}/user", headers=headers)
            user_resp.raise_for_status()
            user_data = user_resp.json()

            if not user_data.get("email"):
                emails_resp = await client.get(f"{GITHUB_API_BASE}/user/emails", headers=headers)
                if emails_resp.status_code == 200:
                    emails = emails_resp.json()
                    primary = next((e for e in emails if e.get("primary") and e.get("verified")), None)
                    verified = next((e for e in emails if e.get("verified")), None)
                    chosen = primary or verified
                    if chosen:
                        user_data["email"] = chosen["email"]

            return user_data

    async def list_user_installations(self, user_token: str) -> list[dict[str, Any]]:
        """List GitHub App installations accessible to the authenticated user."""
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.get(
                f"{GITHUB_API_BASE}/user/installations",
                headers={
                    "Authorization": f"Bearer {user_token}",
                    "Accept": "application/vnd.github+json",
                },
            )
            resp.raise_for_status()
            return resp.json().get("installations", [])

    async def list_installation_repos(self, installation_id: int) -> list[dict[str, Any]]:
        """List repositories accessible under a specific GitHub App installation."""
        token = await self.get_installation_token(installation_id)
        repos: list[dict[str, Any]] = []
        page = 1
        async with httpx.AsyncClient(timeout=20.0) as client:
            while True:
                resp = await client.get(
                    f"{GITHUB_API_BASE}/installation/repositories",
                    params={"per_page": 100, "page": page},
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Accept": "application/vnd.github+json",
                    },
                )
                resp.raise_for_status()
                batch = resp.json().get("repositories", [])
                repos.extend(batch)
                if len(batch) < 100:
                    break
                page += 1
        return repos

    def get_commit_details_sync(self, installation_id: int, full_name: str, sha: str) -> dict[str, Any]:
        """Fetch full commit metadata, author verification, and file diffs synchronously."""
        token = self.get_installation_token_sync(installation_id)
        with httpx.Client(timeout=30.0) as client:
            resp = client.get(
                f"{GITHUB_API_BASE}/repos/{full_name}/commits/{sha}",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github+json",
                },
            )
            resp.raise_for_status()
            return resp.json()

    def list_recent_commits_sync(
        self,
        installation_id: int,
        full_name: str,
        branch: str = "main",
        per_page: int = 100,
        max_commits: int = 200,
        since: datetime | None = None,
    ) -> list[dict[str, Any]]:
        """Fetch commit history on a branch (paginated up to max_commits) for initial repository sync."""
        token = self.get_installation_token_sync(installation_id)
        commits: list[dict[str, Any]] = []
        page = 1
        with httpx.Client(timeout=30.0) as client:
            while len(commits) < max_commits:
                params: dict[str, Any] = {
                    "sha": branch,
                    "per_page": min(per_page, 100),
                    "page": page,
                }
                if since is not None:
                    params["since"] = since.isoformat()

                resp = client.get(
                    f"{GITHUB_API_BASE}/repos/{full_name}/commits",
                    params=params,
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Accept": "application/vnd.github+json",
                    },
                )
                resp.raise_for_status()
                batch = resp.json()
                if not batch:
                    break
                commits.extend(batch)
                if len(batch) < min(per_page, 100):
                    break
                page += 1
        return commits[:max_commits]
