from app.services import import_processor

# Import processor automated tests
def test_process_job_import_counts_new_jobs(monkeypatch):

    sample_job = {
        "external_id": "TEST-NEW-001",
        "title": "Python Developer",
        "company": "Test Company",
        "source": "jobicy"
    }

    monkeypatch.setattr(
        import_processor,
        "create_import_log",
        lambda: "fake_log_id"
    )

    monkeypatch.setattr(
        import_processor,
        "parse_jobs_xml",
        lambda: {"jobs": [sample_job], "feed_errors": []}
    )

    monkeypatch.setattr(
        import_processor,
        "save_job",
        lambda job: "new"
    )

    monkeypatch.setattr(
        import_processor,
        "finish_import_log",
        lambda **kwargs: None
    )

    result = import_processor.process_job_import()

    assert result["total_fetched"] == 1
    assert result["total_imported"] == 1
    assert result["new_jobs"] == 1
    assert result["updated_jobs"] == 0
    assert result["failed_jobs"] == 0
    assert result["status"] == "completed"
    assert result["errors"] == []

def test_process_job_import_counts_updated_jobs(monkeypatch):

    sample_job = {
        "external_id": "TEST-UPDATED-001",
        "title": "Senior Python Developer",
        "company": "Test Company",
        "source": "jobicy"
    }

    monkeypatch.setattr(
        import_processor,
        "create_import_log",
        lambda: "fake_log_id"
    )

    monkeypatch.setattr(
        import_processor,
        "parse_jobs_xml",
        lambda: {"jobs": [sample_job], "feed_errors": []}
    )

    monkeypatch.setattr(
        import_processor,
        "save_job",
        lambda job: "updated"
    )

    monkeypatch.setattr(
        import_processor,
        "finish_import_log",
        lambda **kwargs: None
    )

    result = import_processor.process_job_import()

    assert result["total_fetched"] == 1
    assert result["total_imported"] == 1
    assert result["new_jobs"] == 0
    assert result["updated_jobs"] == 1
    assert result["failed_jobs"] == 0
    assert result["status"] == "completed"
    assert result["errors"] == []

def test_process_job_import_counts_failed_jobs(monkeypatch):

    invalid_job = {
        "external_id": "TEST-INVALID-001",
        "title": None,
        "company": "Test Company",
        "source": "jobicy"
    }

    monkeypatch.setattr(
        import_processor,
        "create_import_log",
        lambda: "fake_log_id"
    )

    monkeypatch.setattr(
        import_processor,
        "parse_jobs_xml",
        lambda: {"jobs": [invalid_job], "feed_errors": []}
    )

    monkeypatch.setattr(
        import_processor,
        "save_job",
        lambda job: "new"
    )

    monkeypatch.setattr(
        import_processor,
        "finish_import_log",
        lambda **kwargs: None
    )

    saved_errors = []

    monkeypatch.setattr(
    import_processor,
    "save_import_error",
    lambda **kwargs: saved_errors.append(kwargs)
    )

    result = import_processor.process_job_import()

    assert result["total_fetched"] == 1
    assert result["total_imported"] == 0
    assert result["new_jobs"] == 0
    assert result["updated_jobs"] == 0
    assert result["failed_jobs"] == 1
    assert result["status"] == "completed_with_errors"
    assert len(result["errors"]) == 1
    assert "title" in result["errors"][0]
    assert len(saved_errors) == 1
    assert saved_errors[0]["job_data"]["external_id"] == "TEST-INVALID-001"
    assert "title" in saved_errors[0]["error_message"]

# Step 4 — Test feed failure handling

def test_process_job_import_handles_feed_errors(monkeypatch):
    feed_errors = [
        {
            "feed": "https://feed.example/jobs.xml",
            "error": "Connection failed"
        }
    ]

    saved_log = {}

    monkeypatch.setattr(
        import_processor,
        "create_import_log",
        lambda: "fake_log_id"
    )

    monkeypatch.setattr(
        import_processor,
        "parse_jobs_xml",
        lambda: {"jobs": [], "feed_errors": feed_errors}
    )

    monkeypatch.setattr(
        import_processor,
        "save_job",
        lambda job: "new"
    )

    monkeypatch.setattr(
        import_processor,
        "finish_import_log",
        lambda **kwargs: saved_log.update(kwargs)
    )

    result = import_processor.process_job_import()

    assert result["total_fetched"] == 0
    assert result["total_imported"] == 0
    assert result["failed_jobs"] == 0
    assert result["status"] == "completed_with_errors"
    assert result["feed_errors"] == feed_errors
    assert "Feed failed:" in result["errors"][0]

    assert saved_log["status"] == "completed_with_errors"
    assert "feed.example" in saved_log["error_message"]
