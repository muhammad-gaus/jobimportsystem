
from datetime import datetime, timezone

from app.database import db
from app.models.import_log import ImportLog


import_logs_collection = db["import_logs"]


def create_import_log() -> str:
    log = ImportLog()
    result = import_logs_collection.insert_one(log.model_dump())
    return str(result.inserted_id)


def finish_import_log(
    log_id: str,
    total_fetched: int,
    total_imported: int,
    new_jobs: int,
    updated_jobs: int,
    failed_jobs: int,
    status: str = "completed",
    error_message: str | None = None,
) -> bool:
    from bson import ObjectId

    result = import_logs_collection.update_one(
        {"_id": ObjectId(log_id)},
        {
            "$set": {
                "completed_at": datetime.now(timezone.utc),
                "status": status,
                "total_fetched": total_fetched,
                "total_imported": total_imported,
                "new_jobs": new_jobs,
                "updated_jobs": updated_jobs,
                "failed_jobs": failed_jobs,
                "error_message": error_message,
            }
        },
    )

    return result.modified_count == 1



def save_import_error(
    log_id: str,
    job_data: dict,
    error_message: str,
) -> None:
    from bson import ObjectId

    db["import_errors"].insert_one({
        "import_log_id": ObjectId(log_id),
        "external_id": job_data.get("external_id"),
        "title": job_data.get("title"),
        "company": job_data.get("company"),
        "error_message": error_message,
        "created_at": datetime.now(timezone.utc),
    })
