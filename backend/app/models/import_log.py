
from pydantic import BaseModel, Field
from datetime import datetime, timezone
from typing import Optional


class ImportLog(BaseModel):
    started_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    completed_at: Optional[datetime] = None

    status: str = "running"

    total_fetched: int = 0
    total_imported: int = 0
    new_jobs: int = 0
    updated_jobs: int = 0
    failed_jobs: int = 0

    error_message: Optional[str] = None
