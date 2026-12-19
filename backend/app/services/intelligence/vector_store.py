import time
import uuid
from typing import Any
from urllib.parse import urlparse
import socket

from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    FieldCondition,
    Filter,
    MatchValue,
    PayloadSchemaType,
    PointStruct,
    VectorParams,
)

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

_QDRANT_STATE: dict[str, float | bool] = {"checked_at": 0.0, "available": False}
_QDRANT_RETRY_COOLDOWN = 60.0


class QdrantVectorStore:
    """Multi-tenant Qdrant vector store for repository code intelligence and RAG."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.collection_name = self.settings.QDRANT_COLLECTION_NAME
        self.client = QdrantClient(
            url=self.settings.QDRANT_URL,
            api_key=self.settings.QDRANT_API_KEY or None,
            timeout=10.0,
            check_compatibility=False,
        )

    def _is_available(self) -> bool:
        """Fail fast when Qdrant is not deployed (e.g., single-service cloud hosting)."""
        now = time.monotonic()
        if (now - float(_QDRANT_STATE["checked_at"])) < _QDRANT_RETRY_COOLDOWN:
            return bool(_QDRANT_STATE["available"])

        parsed = urlparse(self.settings.QDRANT_URL)
        host = parsed.hostname
        port = parsed.port or (443 if parsed.scheme == "https" else 6333)
        ok = False
        if host:
            try:
                with socket.create_connection((host, port), timeout=0.8):
                    ok = True
            except OSError:
                ok = False
        _QDRANT_STATE["checked_at"] = now
        _QDRANT_STATE["available"] = ok
        if not ok:
            logger.warning("qdrant_unavailable_skipping_vectors", url=self.settings.QDRANT_URL)
        return ok

    def ensure_collection(self, vector_size: int | None = None) -> None:
        """Create the Qdrant collection and tenant payload indexes if missing."""
        dim = vector_size or self.settings.EMBEDDING_DIMENSION
        existing = [c.name for c in self.client.get_collections().collections]
        if self.collection_name not in existing:
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
            )
            self.client.create_payload_index(
                collection_name=self.collection_name,
                field_name="organization_id",
                field_schema=PayloadSchemaType.KEYWORD,
            )
            self.client.create_payload_index(
                collection_name=self.collection_name,
                field_name="repository_id",
                field_schema=PayloadSchemaType.KEYWORD,
            )
            self.client.create_payload_index(
                collection_name=self.collection_name,
                field_name="file_path",
                field_schema=PayloadSchemaType.KEYWORD,
            )
            logger.info("qdrant_collection_created", collection=self.collection_name, dim=dim)

    def upsert_chunks(self, points: list[dict[str, Any]]) -> None:
        """Upsert embedded code chunks into Qdrant (gracefully skipped if unreachable)."""
        if not points or not self._is_available():
            return
        try:
            self.ensure_collection(len(points[0]["vector"]))
            qdrant_points = [
                PointStruct(
                    id=p["id"],
                    vector=p["vector"],
                    payload=p["payload"],
                )
                for p in points
            ]
            self.client.upsert(collection_name=self.collection_name, points=qdrant_points)
        except Exception as exc:
            _QDRANT_STATE["checked_at"] = time.monotonic()
            _QDRANT_STATE["available"] = False
            logger.warning("qdrant_upsert_skipped", error=str(exc))

    def delete_file_chunks(self, organization_id: uuid.UUID, repository_id: uuid.UUID, file_path: str) -> None:
        """Remove stale vectors for a specific file before re-indexing."""
        if not self._is_available():
            return
        try:
            self.ensure_collection()
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=Filter(
                    must=[
                        FieldCondition(key="organization_id", match=MatchValue(value=str(organization_id))),
                        FieldCondition(key="repository_id", match=MatchValue(value=str(repository_id))),
                        FieldCondition(key="file_path", match=MatchValue(value=file_path)),
                    ]
                ),
            )
        except Exception as exc:
            _QDRANT_STATE["checked_at"] = time.monotonic()
            _QDRANT_STATE["available"] = False
            logger.warning("qdrant_delete_skipped", error=str(exc))

    def search(
        self,
        organization_id: uuid.UUID,
        query_vector: list[float],
        repository_id: uuid.UUID | None = None,
        limit: int = 8,
    ) -> list[dict[str, Any]]:
        """Perform strictly tenant-isolated semantic search over indexed code chunks."""
        if not self._is_available():
            return []
        try:
            self.ensure_collection(len(query_vector))
            conditions = [
                FieldCondition(key="organization_id", match=MatchValue(value=str(organization_id))),
            ]
            if repository_id is not None:
                conditions.append(
                    FieldCondition(key="repository_id", match=MatchValue(value=str(repository_id))),
                )

            results = self.client.query_points(
                collection_name=self.collection_name,
                query=query_vector,
                query_filter=Filter(must=conditions),
                limit=limit,
                with_payload=True,
            )
            return [
                {
                    "score": hit.score,
                    **(hit.payload or {}),
                }
                for hit in results.points
            ]
        except Exception as exc:
            _QDRANT_STATE["checked_at"] = time.monotonic()
            _QDRANT_STATE["available"] = False
            logger.warning("qdrant_search_skipped", error=str(exc))
            return []
