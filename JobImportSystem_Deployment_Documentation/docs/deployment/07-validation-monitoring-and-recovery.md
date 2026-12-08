# 07 --- Validation, Monitoring, and Recovery SOP

## End-to-end validation

1.  Open the Vercel frontend.
2.  Confirm dashboard loads data from Render.
3.  Open Jobs and verify records, search, and pagination.
4.  Open Import History and verify recent runs.
5.  Open Failed Records and verify page/API response.
6.  Open Render `/docs`; test API endpoints.
7.  Submit a manual import from Swagger or frontend.
8.  Confirm task is accepted and status can be retrieved.
9.  Confirm EC2 Worker receives and executes the task.
10. Confirm MongoDB Atlas reflects expected job/import history updates.
11. Confirm Celery Beat remains running and schedules the hourly import.

## Health checks

### Render

-   Inspect deployment/build logs.
-   Inspect runtime logs for API errors and Celery task submission
    issues.
-   Test API health/root and data endpoints.

### Vercel

-   Inspect deployment logs if build fails.
-   Check browser console and Network tab for failed API calls,
    incorrect API URL, and CORS.

### EC2

``` bash
systemctl status celery-worker
systemctl status celery-beat
journalctl -u celery-worker -n 100 --no-pager
journalctl -u celery-beat -n 100 --no-pager
```

If still running manually, inspect processes/logs in the active SSH
terminals; systemd checks apply only after service setup.

## Recovery checklist

1.  Identify which layer failed: UI, API, database, Redis, Worker, or
    Beat.
2.  Capture exact error and timestamp.
3.  Check service status and latest logs.
4.  Verify relevant environment variable exists; do not print its secret
    value.
5.  Check endpoint/URI scheme and service configuration.
6.  Make one controlled change at a time.
7.  Redeploy/restart only the affected service.
8.  Repeat the corresponding smoke test.
9.  Record root cause, fix, and validation result in the error log.

## Deployment completion status

-   Vercel frontend deployed and user confirmed it loads data without
    errors.
-   Render FastAPI backend deployed.
-   MongoDB Atlas connection verified from EC2.
-   Upstash Redis connectivity verified from EC2.
-   Celery Worker connected and task registration/inspection verified.
-   A successful import task was recorded.
-   CORS updated to include deployed Vercel origin and frontend retested
    successfully.
-   **systemd auto-start and EC2 reboot recovery: pending/unverified in
    the captured record.**
-   **A full clean reboot test and post-reboot end-to-end import:
    pending/unverified.**

## Evidence to add when available

-   Redacted Render build/runtime logs
-   Vercel successful deployment log
-   Browser Network/Console success screenshot
-   Celery worker readiness and `inspect ping` output
-   Import history record for a successful run
-   systemd status and post-reboot validation output


## EC2 systemd auto-start verification

Current confirmed state:

- `celery-worker.service` is enabled and was confirmed active/running.
- `celery-beat.service` is enabled and was confirmed active/running.
- Both services are configured to start through systemd.
- **Automatic startup after an EC2 reboot is not yet verified.**
- A post-reboot service check and scheduled/import workflow validation remain to be completed.

After a planned reboot, reconnect to the EC2 instance and run:

```bash
sudo systemctl status celery-worker --no-pager
sudo systemctl status celery-beat --no-pager
sudo systemctl is-enabled celery-worker
sudo systemctl is-enabled celery-beat
sudo journalctl -u celery-worker -n 30 --no-pager
sudo journalctl -u celery-beat -n 30 --no-pager
```

Then verify the API/dashboard is available and that a scheduled or manual import completes successfully.
