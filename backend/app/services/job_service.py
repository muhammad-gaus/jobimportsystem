
from datetime import datetime, timezone

from app.database import db
from app.models.job import Job


jobs_collection = db["jobs"]


def save_job(job: Job) -> str:
    job_data = job.model_dump()

    external_id = job_data["external_id"]

    # Find the job using its external ID
    existing_job = jobs_collection.find_one(
        {"external_id": external_id}
    )

    # Update an existing job
    if existing_job:
        job_data.pop("created_at", None)

        job_data["updated_at"] = datetime.now(timezone.utc)

        jobs_collection.update_one(
            {"external_id": external_id},
            {"$set": job_data}
        )

        return "updated"

    # Insert a new job
    jobs_collection.insert_one(job_data)

    return "new"
