"""
Pydantic is a Python library that validates data and converts compatible 
values into the expected types
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone


class Job(BaseModel):
    external_id: str
    title: str
    company: str
    category: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    job_url: Optional[str] = None
    source: str = "external_api"
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )