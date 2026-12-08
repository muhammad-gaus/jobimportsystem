
from fastapi import APIRouter, HTTPException

from app.database import db


router = APIRouter(
    prefix="/api/jobs",
    tags=["Jobs"]
)


@router.get("/")
def get_all_jobs():
    jobs = list(db["jobs"].find({}, {"_id": 0}))
    return {
        "total": len(jobs),
        "jobs": jobs
    }


@router.get("/{external_id}")
def get_job(external_id: str):
    job = db["jobs"].find_one(
        {"external_id": external_id},
        {"_id": 0}
    )

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job