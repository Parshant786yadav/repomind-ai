from celery import Celery
from celery.schedules import crontab

from app.core.config import get_settings
from app.core.logging import configure_logging

configure_logging()
settings = get_settings()

celery_app = Celery(
    "repomind_workers",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=["app.workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    task_default_queue="repomind_default",
    beat_schedule={
        "daily-org-reports": {
            "task": "app.workers.tasks.generate_scheduled_reports_task",
            "schedule": crontab(hour=8, minute=0),
            "args": ("daily",),
        },
        "weekly-org-reports": {
            "task": "app.workers.tasks.generate_scheduled_reports_task",
            "schedule": crontab(hour=8, minute=15, day_of_week="monday"),
            "args": ("weekly",),
        },
    },
)
