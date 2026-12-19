import uuid
from datetime import datetime, timedelta, timezone

from app.core.logging import get_logger
from app.db.session import SyncSessionLocal
from app.models.commit import Commit, DeveloperIdentity
from app.models.github import GitHubInstallation, Repository
from app.models.organization import Organization
from app.services.ai.commit_analyzer_graph import analyze_commit_with_langgraph
from app.services.ai.report_generator import generate_activity_report
from app.services.github.client import GitHubAppClient
from app.services.intelligence.repo_indexer import RepositoryIndexer
from app.workers.celery_app import celery_app
from app.workers.dispatcher import is_import_stopped

logger = get_logger(__name__)


def _upsert_commit_from_github(
    db,
    repository: Repository,
    gh_commit: dict,
    branch: str,
) -> Commit:
    """Persist commit and verified developer identity from GitHub API commit payload."""
    sha = gh_commit["sha"]
    existing = (
        db.query(Commit)
        .filter(Commit.repository_id == repository.id, Commit.sha == sha)
        .first()
    )
    if existing:
        return existing

    commit_obj = gh_commit.get("commit", {})
    author_meta = commit_obj.get("author", {})
    gh_author = gh_commit.get("author") or {}
    verification = commit_obj.get("verification") or {}

    author_login = gh_author.get("login")
    author_name = author_meta.get("name") or author_login or "Unknown"
    author_email = author_meta.get("email")
    committed_at_str = author_meta.get("date")
    committed_at = (
        datetime.fromisoformat(committed_at_str.replace("Z", "+00:00"))
        if committed_at_str
        else datetime.now(timezone.utc)
    )

    developer_id = None
    if author_login:
        dev = (
            db.query(DeveloperIdentity)
            .filter(
                DeveloperIdentity.organization_id == repository.organization_id,
                DeveloperIdentity.github_login == author_login,
            )
            .first()
        )
        if not dev:
            dev = DeveloperIdentity(
                organization_id=repository.organization_id,
                github_user_id=gh_author.get("id"),
                github_login=author_login,
                display_name=author_name,
                email=author_email,
                avatar_url=gh_author.get("avatar_url"),
                is_verified=bool(verification.get("verified", False)),
            )
            db.add(dev)
            db.flush()
        elif verification.get("verified"):
            dev.is_verified = True
        developer_id = dev.id

    files = gh_commit.get("files") or []
    files_changed = [f["filename"] for f in files if "filename" in f]
    stats = gh_commit.get("stats") or {}

    diff_parts = []
    for f in files[:15]:
        patch = f.get("patch")
        if patch:
            diff_parts.append(f"--- {f['filename']} ---\n{patch[:1500]}")
    raw_diff_excerpt = "\n\n".join(diff_parts)[:12000]

    commit = Commit(
        organization_id=repository.organization_id,
        repository_id=repository.id,
        developer_id=developer_id,
        sha=sha,
        message=commit_obj.get("message", ""),
        branch=branch,
        html_url=gh_commit.get("html_url"),
        author_name=author_name,
        author_email=author_email,
        author_github_login=author_login,
        verified_signature=bool(verification.get("verified", False)),
        committed_at=committed_at,
        files_changed=files_changed,
        additions=stats.get("additions", 0),
        deletions=stats.get("deletions", 0),
        raw_diff_excerpt=raw_diff_excerpt,
        analysis_status="pending",
    )
    db.add(commit)
    db.commit()
    db.refresh(commit)
    return commit


def run_index_repository(repository_id: str, sync_recent_commits: bool = True) -> None:
    """Full AST + Qdrant repository indexing and initial commit sync (thread or Celery safe)."""
    with SyncSessionLocal() as db:
        repo = db.get(Repository, uuid.UUID(repository_id))
        if not repo:
            return
        indexer = RepositoryIndexer()
        indexer.index_repository(db, repo)

        if sync_recent_commits and repo.installation_id:
            inst = db.get(GitHubInstallation, repo.installation_id)
            if inst:
                gh = GitHubAppClient()
                since_dt = datetime.now(timezone.utc) - timedelta(days=15)
                recent = gh.list_recent_commits_sync(
                    inst.installation_id,
                    repo.full_name,
                    branch=repo.default_branch,
                    per_page=100,
                    max_commits=200,
                    since=since_dt,
                )
                for item in recent:
                    if is_import_stopped(repository_id):
                        logger.info("historical_import_stopped_by_user", repository_id=repository_id)
                        repo.index_status = "paused"
                        db.commit()
                        break
                    sha = item["sha"]
                    try:
                        details = gh.get_commit_details_sync(inst.installation_id, repo.full_name, sha)
                        commit = _upsert_commit_from_github(db, repo, details, repo.default_branch)
                        if commit.analysis_status in ("pending", "failed"):
                            analyze_commit_with_langgraph(db, commit, repo.full_name)
                    except Exception as commit_exc:
                        logger.warning(
                            "commit_sync_or_analysis_error",
                            sha=sha,
                            error=str(commit_exc),
                        )


@celery_app.task(bind=True, max_retries=3, default_retry_delay=30)
def index_repository_task(self, repository_id: str, sync_recent_commits: bool = True) -> None:
    """Celery wrapper for full AST + Qdrant repository indexing and initial commit sync."""
    try:
        run_index_repository(repository_id, sync_recent_commits)
    except Exception as exc:
        logger.exception("index_repository_task_error", repository_id=repository_id, error=str(exc))
        raise self.retry(exc=exc)


def run_process_push_event(
    repository_id: str,
    branch: str,
    commit_shas: list[str],
    changed_files: list[str],
) -> None:
    """Process a GitHub push webhook: fetch diffs, update RAG index, and analyze commits."""
    with SyncSessionLocal() as db:
        repo = db.get(Repository, uuid.UUID(repository_id))
        if not repo or not repo.installation_id:
            return
        inst = db.get(GitHubInstallation, repo.installation_id)
        if not inst:
            return

        if changed_files and branch == repo.default_branch:
            indexer = RepositoryIndexer()
            indexer.index_repository(db, repo, file_filter=changed_files)

        gh = GitHubAppClient()
        for sha in commit_shas:
            details = gh.get_commit_details_sync(inst.installation_id, repo.full_name, sha)
            commit = _upsert_commit_from_github(db, repo, details, branch)
            if commit.analysis_status in ("pending", "failed"):
                analyze_commit_with_langgraph(db, commit, repo.full_name)


@celery_app.task(bind=True, max_retries=3, default_retry_delay=15)
def process_push_event_task(
    self,
    repository_id: str,
    branch: str,
    commit_shas: list[str],
    changed_files: list[str],
) -> None:
    """Celery wrapper for processing a GitHub push webhook."""
    try:
        run_process_push_event(repository_id, branch, commit_shas, changed_files)
    except Exception as exc:
        logger.exception("process_push_event_failed", repository_id=repository_id, error=str(exc))
        raise self.retry(exc=exc)


@celery_app.task
def generate_scheduled_reports_task(period_type: str = "daily") -> None:
    """Generate daily or weekly reports for all active organizations."""
    with SyncSessionLocal() as db:
        orgs = db.query(Organization).all()
        for org in orgs:
            try:
                generate_activity_report(db, org.id, period_type=period_type)
            except Exception as exc:
                logger.exception("scheduled_report_failed", org_id=str(org.id), error=str(exc))
