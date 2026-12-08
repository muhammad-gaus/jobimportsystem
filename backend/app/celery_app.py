import ssl

from celery import Celery
from celery.schedules import crontab
from app.config import REDIS_URL

if REDIS_URL:
    broker_url = REDIS_URL
    result_backend = REDIS_URL
else:
    broker_url = "redis://localhost:6380/0"
    result_backend = "redis://localhost:6380/1"

celery_app = Celery(
    "job_import_system",
    broker=broker_url,
    backend=result_backend,
    include=["app.tasks.import_tasks"],
)

# Secure TLS certificate verification for Upstash Redis
if broker_url.startswith("rediss://"):
    celery_app.conf.broker_use_ssl = {
        "ssl_cert_reqs": ssl.CERT_REQUIRED,
    }

if result_backend.startswith("rediss://"):
    celery_app.conf.redis_backend_use_ssl = {
        "ssl_cert_reqs": ssl.CERT_REQUIRED,
    }

celery_app.conf.beat_schedule = {
    "import-jobs-every-hour": {
        "task": "tasks.import_jobs",
        "schedule": crontab(minute=0),
    },
}
