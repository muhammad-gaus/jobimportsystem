
import os
from pathlib import Path
from dotenv import load_dotenv

# Find the project root folder
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Load the .env file from the project root
load_dotenv(PROJECT_ROOT / ".env")

# Read the MongoDB connection URL
MONGODB_URL = os.getenv("MONGODB_URL")
REDIS_URL = os.getenv("REDIS_URL")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is missing from the .env file")

JOBICY_URLS = [
    "https://jobicy.com/?feed=job_feed",
    "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time",
    "https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france",
    "https://jobicy.com/?feed=job_feed&job_categories=design-multimedia",
    "https://jobicy.com/?feed=job_feed&job_categories=data-science",
]
