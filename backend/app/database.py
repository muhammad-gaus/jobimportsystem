
from pymongo import MongoClient
from app.config import MONGODB_URL

# Connect to MongoDB
client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)

# Select the project database
db = client["job_import_system"]

# Check whether MongoDB is reachable
def check_mongodb_connection():
    client.admin.command("ping")
    return True

# Prevent duplicate jobs with the same external ID
db["jobs"].create_index(
    "external_id",
    unique=True
)
