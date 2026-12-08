from fastapi import APIRouter
from app.database import db
from app.tasks.import_tasks import import_jobs_task
from celery.result import AsyncResult
from app.celery_app import celery_app


router = APIRouter(
    prefix="/api/import-history",
    tags=["Import History"]
)


@router.get("/")
def get_import_history():
    logs = list(
        db["import_logs"]
        .find({}, {"_id": 0})
        .sort("started_at", -1)
        .limit(50)
    )

    return {
        "total": len(logs),
        "import_history": logs
    }

@router.post("/run")
def run_import():
    task = import_jobs_task.delay()

    return {
        "message": "Job import task submitted successfully",
        "task_id": task.id,
        "task_status": "submitted"
    }

@router.get("/status/{task_id}")
def get_task_status(task_id: str):

    task_result = AsyncResult(
        task_id,
        app=celery_app
    )

    return {
        "task_id": task_id,
        "task_status": task_result.status,
        "task_result": task_result.result
    }



@router.get("/errors")
def get_failed_records():
    errors = list(
        db["import_errors"]
        .find({}, {"_id": 0})
        .sort("created_at", -1)
        .limit(100)
    )

    for error in errors:
        error["import_log_id"] = str(error["import_log_id"])

    return {
        "total": len(errors),
        "failed_records": errors
    }
