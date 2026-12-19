from functools import lru_cache
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    APP_NAME: str = "RepoMind AI"
    ENVIRONMENT: Literal["development", "staging", "production"] = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str = "dev-insecure-secret-key-change-in-production"
    ENCRYPTION_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    CORS_ORIGINS: str = "http://localhost:3000"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://repomind:repomind_dev_password@localhost:5432/repomind"
    DATABASE_URL_SYNC: str = "postgresql+psycopg2://repomind:repomind_dev_password@localhost:5432/repomind"
    DATABASE_URL_UNPOOLED: str = ""
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20

    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # Qdrant
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_API_KEY: str | None = None
    QDRANT_COLLECTION_NAME: str = "repomind_code_chunks"
    EMBEDDING_DIMENSION: int = 1536

    # GitHub App & OAuth
    GITHUB_APP_ID: str = ""
    GITHUB_APP_SLUG: str = "repomind-ai"
    GITHUB_CLIENT_ID: str = ""
    GITHUB_CLIENT_SECRET: str = ""
    GITHUB_WEBHOOK_SECRET: str = ""
    GITHUB_PRIVATE_KEY: str = ""
    REPO_CLONE_DIR: str = "/tmp/repomind_repos"

    # AI / LLM
    LLM_PROVIDER: Literal["openai", "gemini", "groq"] = "openai"
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_EMBEDDING_MODEL: str = "text-embedding-3-small"

    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "openai/gpt-oss-120b"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    GEMINI_EMBEDDING_MODEL: str = "text-embedding-004"

    # Langfuse
    LANGFUSE_ENABLED: bool = False
    LANGFUSE_PUBLIC_KEY: str = ""
    LANGFUSE_SECRET_KEY: str = ""
    LANGFUSE_HOST: str = "https://cloud.langfuse.com"

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_async_db_url(cls, v: str) -> str:
        if isinstance(v, str):
            if v.startswith("postgres://"):
                v = v.replace("postgres://", "postgresql+asyncpg://", 1)
            elif v.startswith("postgresql://"):
                v = v.replace("postgresql://", "postgresql+asyncpg://", 1)
            if "postgresql+asyncpg://" in v and "?" in v:
                from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

                parts = urlsplit(v)
                params = [(k, val) for k, val in parse_qsl(parts.query) if k != "channel_binding"]
                params = [("ssl", val) if k == "sslmode" else (k, val) for k, val in params]
                v = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(params), parts.fragment))
        return v

    def model_post_init(self, __context: object) -> None:
        if "localhost" in self.DATABASE_URL and self.DATABASE_URL_UNPOOLED:
            self.DATABASE_URL = self.normalize_async_db_url(self.DATABASE_URL_UNPOOLED)

    def get_sync_database_url(self) -> str:
        """Return sync psycopg2 URL, falling back to DATABASE_URL_UNPOOLED or DATABASE_URL."""
        sync_url = self.DATABASE_URL_SYNC
        if "localhost" in sync_url:
            if self.DATABASE_URL_UNPOOLED:
                sync_url = self.DATABASE_URL_UNPOOLED
            elif "localhost" not in self.DATABASE_URL:
                sync_url = self.DATABASE_URL
        if sync_url.startswith("postgres://"):
            sync_url = sync_url.replace("postgres://", "postgresql+psycopg2://", 1)
        elif sync_url.startswith("postgresql+asyncpg://"):
            sync_url = sync_url.replace("postgresql+asyncpg://", "postgresql+psycopg2://", 1)
        elif sync_url.startswith("postgresql://"):
            sync_url = sync_url.replace("postgresql://", "postgresql+psycopg2://", 1)
        if "ssl=" in sync_url and "sslmode=" not in sync_url:
            sync_url = sync_url.replace("ssl=", "sslmode=")
        return sync_url

    @field_validator("DATABASE_URL_SYNC", mode="before")
    @classmethod
    def normalize_sync_db_url(cls, v: str) -> str:
        if isinstance(v, str):
            if v.startswith("postgres://"):
                return v.replace("postgres://", "postgresql+psycopg2://", 1)
            if v.startswith("postgresql+asyncpg://"):
                return v.replace("postgresql+asyncpg://", "postgresql+psycopg2://", 1)
            if v.startswith("postgresql://"):
                return v.replace("postgresql://", "postgresql+psycopg2://", 1)
        return v

    def get_cors_origins(self) -> list[str]:
        """Parse CORS_ORIGINS from JSON list, comma-separated URLs, or empty string."""
        raw = (self.CORS_ORIGINS or "").strip()
        origins: list[str] = []
        if raw:
            import json

            try:
                parsed = json.loads(raw)
                if isinstance(parsed, list):
                    origins = [str(item).strip().rstrip("/") for item in parsed if str(item).strip()]
            except json.JSONDecodeError:
                origins = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
        if self.FRONTEND_URL:
            origins.append(self.FRONTEND_URL.strip().rstrip("/"))
        return list(dict.fromkeys(origins))

    def get_github_private_key(self) -> str:
        """Return normalized PEM private key (supports literal \\n or base64)."""
        key = self.GITHUB_PRIVATE_KEY.strip()
        if not key:
            return ""
        if "BEGIN" not in key:
            import base64

            try:
                return base64.b64decode(key).decode("utf-8")
            except Exception:
                return key
        return key.replace("\\n", "\n")


@lru_cache
def get_settings() -> Settings:
    return Settings()
