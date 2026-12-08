from app.celery_app import celery_app
from app.services.import_processor import process_job_import


@celery_app.task(name="tasks.import_jobs")
def import_jobs_task():
    return process_job_import()