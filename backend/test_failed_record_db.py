
from app.models.job import Job
from app.services.import_service import (
    create_import_log,
    save_import_error,
    finish_import_log,
)


# 1. Create a real import log in MongoDB
log_id = create_import_log()

# 2. Create one deliberately invalid job
invalid_job = {
    "external_id": "TEST-DB-ERROR-001",
    "title": None,
    "company": "Test Company",
    "source": "jobicy",
}

# 3. Validate the job and save its error
try:
    Job(**invalid_job)

except Exception as error:
    save_import_error(
        log_id=log_id,
        job_data=invalid_job,
        error_message=str(error),
    )

    print("Failed record saved successfully!")
    print("Error:", error)

# 4. Finish the import log
finish_import_log(
    log_id=log_id,
    total_fetched=1,
    total_imported=0,
    new_jobs=0,
    updated_jobs=0,
    failed_jobs=1,
    status="completed_with_errors",
    error_message="Test validation failure",
)

print("Import log updated successfully.")
