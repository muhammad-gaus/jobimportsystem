from app.services.xml_parser import parse_jobs_xml
from app.models.job import Job
from app.services.job_service import save_job
from app.services.import_service import (
    create_import_log,
    finish_import_log,
    save_import_error
)


def process_job_import():
    log_id = create_import_log()

    total_fetched = 0
    total_imported = 0
    new_jobs = 0
    updated_jobs = 0
    failed_jobs = 0
    errors = []

    try:

        parser_result = parse_jobs_xml()

        jobs_data = parser_result["jobs"]
        feed_errors = parser_result["feed_errors"]

        total_fetched = len(jobs_data) 

        for job_data in jobs_data:
            try:
                job = Job(**job_data)

                result = save_job(job)

                total_imported += 1

                if result == "new":
                    new_jobs += 1

                elif result == "updated":
                    updated_jobs += 1

            except Exception as error:
                failed_jobs += 1
                errors.append(str(error))

                save_import_error(
                    log_id=log_id,
                    job_data=job_data,
                    error_message=str(error)
                )

        status = "completed"

        if failed_jobs > 0 or feed_errors:
            status = "completed_with_errors"

        errors.extend(
            [f"Feed failed: {item['feed']} - {item['error']}" for item in feed_errors]
        )
        error_message = "; ".join(errors) if errors else None

        finish_import_log(
            log_id=log_id,
            total_fetched=total_fetched,
            total_imported=total_imported,
            new_jobs=new_jobs,
            updated_jobs=updated_jobs,
            failed_jobs=failed_jobs,
            status=status,
            error_message=error_message
        )

        return {
            "total_fetched": total_fetched,
            "total_imported": total_imported,
            "new_jobs": new_jobs,
            "updated_jobs": updated_jobs,
            "failed_jobs": failed_jobs,
            "status": status,
            "errors": errors,
            "feed_errors": feed_errors
        }

    except Exception as error:
        error_message = str(error)

        finish_import_log(
            log_id=log_id,
            total_fetched=total_fetched,
            total_imported=total_imported,
            new_jobs=new_jobs,
            updated_jobs=updated_jobs,
            failed_jobs=failed_jobs,
            status="failed",
            error_message=error_message
        )

        return {
            "total_fetched": total_fetched,
            "total_imported": total_imported,
            "new_jobs": new_jobs,
            "updated_jobs": updated_jobs,
            "failed_jobs": failed_jobs,
            "status": "failed",
            "errors": [error_message]
        }
