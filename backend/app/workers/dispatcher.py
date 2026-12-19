import threading
import time
from urllib.parse import urlparse

import redis

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

_LOCAL_STOP_FLAGS: set[str] = set()
_LOCK = threading.Lock()
_REDIS_CACHE: dict[str, float | bool] = {"checked_at": 0.0, "available": False}
_REDIS_CHECK_TTL_SECONDS = 30.0


def _broker_url() -> str:
    return get_settings().CELERY_BROKER_URL


def _redis_url() -> str:
    return get_settings().REDIS_URL


def _can_reach_redis(url: str, timeout: float = 0.5) -> bool:
    """Quickly verify Redis connectivity without hanging on Kombu retry loops."""
    parsed = urlparse(url)
    if not parsed.hostname:
        return False

    try:
        client = redis.from_url(
            url,
            socket_connect_timeout=timeout,
            socket_timeout=timeout,
        )
        try:
            return bool(client.ping())
        finally:
            client.close()
    except Exception:
        return False


def is_redis_available(force: bool = False) -> bool:
    """Cached Redis health check so single-service deployments fall back instantly."""
    now = time.monotonic()
    with _LOCK:
        if not force and (now - float(_REDIS_CACHE["checked_at"])) < _REDIS_CHECK_TTL_SECONDS:
            return bool(_REDIS_CACHE["available"])

    ok = _can_reach_redis(_redis_url()) and (
        _broker_url() == _redis_url() or _can_reach_redis(_broker_url())
    )
    with _LOCK:
        _REDIS_CACHE["checked_at"] = now
        _REDIS_CACHE["available"] = ok
    return ok


def set_stop_import_flag(repository_id: str) -> None:
    """Signal historical import to stop via Redis (if available) and local memory."""
    with _LOCK:
        _LOCAL_STOP_FLAGS.add(repository_id)
    if is_redis_available():
        try:
            client = redis.from_url(_redis_url(), socket_connect_timeout=0.5, socket_timeout=0.5)
            try:
                client.setex(f"repomind:stop_import:{repository_id}", 3600, "1")
            finally:
                client.close()
        except Exception as exc:
            logger.warning("redis_stop_flag_set_failed", repository_id=repository_id, error=str(exc))


def clear_stop_import_flag(repository_id: str) -> None:
    """Clear stop flag in local memory and Redis (if available)."""
    with _LOCK:
        _LOCAL_STOP_FLAGS.discard(repository_id)
    if is_redis_available():
        try:
            client = redis.from_url(_redis_url(), socket_connect_timeout=0.5, socket_timeout=0.5)
            try:
                client.delete(f"repomind:stop_import:{repository_id}")
            finally:
                client.close()
        except Exception as exc:
            logger.warning("redis_stop_flag_clear_failed", repository_id=repository_id, error=str(exc))


def is_import_stopped(repository_id: str) -> bool:
    """Check whether the user requested stopping historical import."""
    with _LOCK:
        if repository_id in _LOCAL_STOP_FLAGS:
            return True
    if is_redis_available():
        try:
            client = redis.from_url(_redis_url(), socket_connect_timeout=0.5, socket_timeout=0.5)
            try:
                return bool(client.get(f"repomind:stop_import:{repository_id}"))
            finally:
                client.close()
        except Exception:
            return False
    return False


def dispatch_index_repository(repository_id: str, sync_recent_commits: bool = True) -> str:
    """Queue indexing via Celery when Redis is up, otherwise run in a background thread."""
    from app.workers.tasks import index_repository_task, run_index_repository

    if is_redis_available():
        try:
            index_repository_task.delay(repository_id, sync_recent_commits)
            return "celery"
        except Exception as exc:
            logger.warning("celery_dispatch_failed_falling_back_to_thread", error=str(exc))

    def _safe_index() -> None:
        try:
            run_index_repository(repository_id, sync_recent_commits)
        except Exception as exc:
            logger.exception("thread_index_repository_failed", repository_id=repository_id, error=str(exc))

    thread = threading.Thread(
        target=_safe_index,
        daemon=True,
        name=f"repomind-index-{repository_id[:8]}",
    )
    thread.start()
    logger.info("index_repository_started_in_thread", repository_id=repository_id)
    return "thread"


def dispatch_push_event(
    repository_id: str,
    branch: str,
    commit_shas: list[str],
    changed_files: list[str],
) -> str:
    """Queue push processing via Celery when Redis is up, otherwise run in a background thread."""
    from app.workers.tasks import process_push_event_task, run_process_push_event

    if is_redis_available():
        try:
            process_push_event_task.delay(repository_id, branch, commit_shas, changed_files)
            return "celery"
        except Exception as exc:
            logger.warning("celery_push_dispatch_failed_falling_back_to_thread", error=str(exc))

    def _safe_push() -> None:
        try:
            run_process_push_event(repository_id, branch, commit_shas, changed_files)
        except Exception as exc:
            logger.exception("thread_push_event_failed", repository_id=repository_id, error=str(exc))

    thread = threading.Thread(
        target=_safe_push,
        daemon=True,
        name=f"repomind-push-{repository_id[:8]}",
    )
    thread.start()
    logger.info("push_event_started_in_thread", repository_id=repository_id)
    return "thread"
