import hashlib
import json
import math
import re
from typing import Any

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)


def _is_valid_key(value: str | None) -> bool:
    if not value:
        return False
    lowered = value.strip().lower()
    return bool(lowered) and "replace" not in lowered and "..." not in lowered


def get_chat_model(temperature: float = 0.1) -> tuple[BaseChatModel, str]:
    """Return configured LangChain chat model (OpenAI, Gemini, or Groq) and its model name."""
    settings = get_settings()
    if settings.LLM_PROVIDER == "groq" and _is_valid_key(settings.GROQ_API_KEY):
        model = ChatOpenAI(
            model=settings.GROQ_MODEL,
            api_key=settings.GROQ_API_KEY,
            base_url="https://api.groq.com/openai/v1",
            temperature=temperature,
        )
        return model, settings.GROQ_MODEL

    if settings.LLM_PROVIDER == "gemini" and _is_valid_key(settings.GEMINI_API_KEY):
        model = ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
            temperature=temperature,
        )
        return model, settings.GEMINI_MODEL

    if _is_valid_key(settings.OPENAI_API_KEY):
        model = ChatOpenAI(
            model=settings.OPENAI_MODEL,
            api_key=settings.OPENAI_API_KEY,
            temperature=temperature,
        )
        return model, settings.OPENAI_MODEL

    if _is_valid_key(settings.GROQ_API_KEY):
        model = ChatOpenAI(
            model=settings.GROQ_MODEL,
            api_key=settings.GROQ_API_KEY,
            base_url="https://api.groq.com/openai/v1",
            temperature=temperature,
        )
        return model, settings.GROQ_MODEL

    if _is_valid_key(settings.GEMINI_API_KEY):
        model = ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
            temperature=temperature,
        )
        return model, settings.GEMINI_MODEL

    raise RuntimeError("No LLM API key configured (OPENAI_API_KEY, GROQ_API_KEY, or GEMINI_API_KEY required).")


def _local_hash_embeddings(texts: list[str], dim: int = 1536) -> list[list[float]]:
    """Deterministic local token-hashing embedding fallback when no embedding API key is set."""
    vectors: list[list[float]] = []
    for text in texts:
        vec = [0.0] * dim
        tokens = re.findall(r"[a-zA-Z_][a-zA-Z0-9_]{1,40}", text.lower())
        for tok in tokens:
            digest = hashlib.sha256(tok.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:4], "little") % dim
            sign = 1.0 if (digest[4] & 1) == 0 else -1.0
            vec[idx] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        vectors.append([v / norm for v in vec])
    return vectors


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Generate embeddings using the configured provider, with local hash fallback."""
    if not texts:
        return []
    settings = get_settings()
    if settings.LLM_PROVIDER == "gemini" and _is_valid_key(settings.GEMINI_API_KEY):
        embedder = GoogleGenerativeAIEmbeddings(
            model=settings.GEMINI_EMBEDDING_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
        )
        return embedder.embed_documents(texts)

    if _is_valid_key(settings.OPENAI_API_KEY):
        embedder = OpenAIEmbeddings(
            model=settings.OPENAI_EMBEDDING_MODEL,
            api_key=settings.OPENAI_API_KEY,
        )
        return embedder.embed_documents(texts)

    if _is_valid_key(settings.GEMINI_API_KEY):
        embedder = GoogleGenerativeAIEmbeddings(
            model=settings.GEMINI_EMBEDDING_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
        )
        return embedder.embed_documents(texts)

    logger.warning("using_local_hash_embeddings_fallback")
    return _local_hash_embeddings(texts, dim=settings.EMBEDDING_DIMENSION)


def embed_query(text: str) -> list[float]:
    """Generate a single embedding vector for a search query."""
    return embed_texts([text])[0]


def get_langfuse_client() -> Any | None:
    """Return an initialized Langfuse client if enabled, else None."""
    settings = get_settings()
    if not settings.LANGFUSE_ENABLED or not settings.LANGFUSE_PUBLIC_KEY or not settings.LANGFUSE_SECRET_KEY:
        return None
    try:
        from langfuse import Langfuse

        return Langfuse(
            public_key=settings.LANGFUSE_PUBLIC_KEY,
            secret_key=settings.LANGFUSE_SECRET_KEY,
            host=settings.LANGFUSE_HOST,
        )
    except Exception as exc:
        logger.warning("langfuse_init_failed", error=str(exc))
        return None


def parse_json_response(raw_content: str) -> dict[str, Any]:
    """Safely extract a JSON object from an LLM response (handles markdown code fences)."""
    text = raw_content.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return json.loads(text)
