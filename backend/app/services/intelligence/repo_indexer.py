import os
import shutil
import uuid
from datetime import datetime, timezone
from pathlib import Path

from git import Repo as GitRepo
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import get_logger
from app.models.commit import CodeChunk
from app.models.github import GitHubInstallation, Repository
from app.services.ai.llm_provider import embed_texts
from app.services.github.client import GitHubAppClient
from app.services.intelligence.ast_parser import IGNORED_DIRS, ASTCodeParser
from app.services.intelligence.vector_store import QdrantVectorStore

logger = get_logger(__name__)

MAX_FILE_BYTES = 250_000
SUPPORTED_TEXT_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".go", ".rs", ".java", ".sql", ".md", ".yml", ".yaml"
}


class RepositoryIndexer:
    """Clones/pulls repositories, extracts AST symbols & dependencies, and indexes into Qdrant."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.github = GitHubAppClient()
        self.parser = ASTCodeParser()
        self.vector_store = QdrantVectorStore()

    def _get_clone_url(self, repository: Repository, db: Session) -> str:
        if repository.installation_id:
            inst = db.get(GitHubInstallation, repository.installation_id)
            if inst:
                token = self.github.get_installation_token_sync(inst.installation_id)
                return f"https://x-access-token:{token}@github.com/{repository.full_name}.git"
        return f"https://github.com/{repository.full_name}.git"

    def index_repository(self, db: Session, repository: Repository, file_filter: list[str] | None = None) -> None:
        """Index full repository or specific changed files into PostgreSQL + Qdrant."""
        repo_dir = Path(self.settings.REPO_CLONE_DIR) / str(repository.organization_id) / str(repository.id)
        try:
            repository.index_status = "indexing"
            repository.index_error = None
            db.commit()

            clone_url = self._get_clone_url(repository, db)
            repo_dir.parent.mkdir(parents=True, exist_ok=True)

            if (repo_dir / ".git").exists():
                git_repo = GitRepo(repo_dir)
                git_repo.remotes.origin.set_url(clone_url)
                git_repo.remotes.origin.fetch()
                git_repo.git.checkout(repository.default_branch)
                git_repo.remotes.origin.pull(repository.default_branch)
            else:
                if repo_dir.exists():
                    shutil.rmtree(repo_dir)
                git_repo = GitRepo.clone_from(
                    clone_url,
                    repo_dir,
                    branch=repository.default_branch,
                    depth=1,
                )

            head_sha = git_repo.head.commit.hexsha
            files_to_index = self._collect_files(repo_dir, file_filter)

            if file_filter is None:
                db.execute(delete(CodeChunk).where(CodeChunk.repository_id == repository.id))
                db.commit()

            total_symbols = 0
            batch_symbols = []

            for rel_path in files_to_index:
                abs_path = repo_dir / rel_path
                if not abs_path.is_file() or abs_path.stat().st_size > MAX_FILE_BYTES:
                    continue

                if file_filter is not None:
                    db.execute(
                        delete(CodeChunk).where(
                            CodeChunk.repository_id == repository.id,
                            CodeChunk.file_path == rel_path,
                        )
                    )
                    self.vector_store.delete_file_chunks(repository.organization_id, repository.id, rel_path)

                source_code = abs_path.read_text(encoding="utf-8", errors="replace")
                parsed = self.parser.parse_file(rel_path, source_code)
                batch_symbols.extend(parsed)

                if len(batch_symbols) >= 40:
                    total_symbols += self._flush_batch(db, repository, batch_symbols)
                    batch_symbols.clear()

            if batch_symbols:
                total_symbols += self._flush_batch(db, repository, batch_symbols)

            repository.index_status = "indexed"
            repository.last_indexed_at = datetime.now(timezone.utc)
            repository.indexed_commit_sha = head_sha
            if file_filter is None:
                repository.total_files = len(files_to_index)
                repository.total_symbols = total_symbols
            else:
                repository.total_symbols = db.query(CodeChunk).filter(CodeChunk.repository_id == repository.id).count()
            db.commit()
            logger.info(
                "repository_indexed",
                repository=repository.full_name,
                files=len(files_to_index),
                symbols=total_symbols,
            )
        except Exception as exc:
            logger.exception("repository_index_failed", repository=repository.full_name, error=str(exc))
            repository.index_status = "failed"
            repository.index_error = str(exc)[:1000]
            db.commit()
            raise

    def _collect_files(self, repo_dir: Path, file_filter: list[str] | None) -> list[str]:
        if file_filter is not None:
            return [
                f for f in file_filter
                if Path(f).suffix.lower() in SUPPORTED_TEXT_EXTENSIONS and (repo_dir / f).exists()
            ]

        collected: list[str] = []
        for root, dirs, files in os.walk(repo_dir):
            dirs[:] = [d for d in dirs if d not in IGNORED_DIRS and not d.startswith(".")]
            for file in files:
                if Path(file).suffix.lower() in SUPPORTED_TEXT_EXTENSIONS:
                    rel = os.path.relpath(os.path.join(root, file), repo_dir).replace("\\", "/")
                    collected.append(rel)
        return collected[:2000]

    def _flush_batch(self, db: Session, repository: Repository, symbols: list) -> int:
        texts = [
            f"File: {s.file_path} ({s.symbol_type}: {s.symbol_name}, lines {s.line_start}-{s.line_end})\n"
            f"Imports: {', '.join(s.imports[:10])}\n\n{s.code}"
            for s in symbols
        ]
        vectors = embed_texts(texts)
        qdrant_points = []

        for sym, vec in zip(symbols, vectors):
            point_id = str(uuid.uuid4())
            qdrant_points.append(
                {
                    "id": point_id,
                    "vector": vec,
                    "payload": {
                        "organization_id": str(repository.organization_id),
                        "repository_id": str(repository.id),
                        "repository_name": repository.full_name,
                        "file_path": sym.file_path,
                        "language": sym.language,
                        "symbol_name": sym.symbol_name,
                        "symbol_type": sym.symbol_type,
                        "line_start": sym.line_start,
                        "line_end": sym.line_end,
                        "imports": sym.imports,
                        "code_excerpt": sym.code[:1500],
                    },
                }
            )
            db.add(
                CodeChunk(
                    organization_id=repository.organization_id,
                    repository_id=repository.id,
                    file_path=sym.file_path,
                    language=sym.language,
                    symbol_name=sym.symbol_name,
                    symbol_type=sym.symbol_type,
                    line_start=sym.line_start,
                    line_end=sym.line_end,
                    imports=sym.imports,
                    qdrant_point_id=point_id,
                    content_hash=sym.content_hash,
                )
            )

        self.vector_store.upsert_chunks(qdrant_points)
        db.commit()
        return len(symbols)
