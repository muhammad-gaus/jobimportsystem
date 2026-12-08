# 03 --- SOP: Render Backend and Environment Configuration

## Purpose

Deploy and troubleshoot the FastAPI backend on Render.

## Deployment checks

1.  Confirm GitHub repository and branch are correct.
2.  Confirm Render Root Directory matches the backend project layout.
3.  Confirm the dependency file path matches the build command.
4.  Confirm the start command targets the FastAPI app, typically
    `uvicorn app.main:app --host 0.0.0.0 --port $PORT` when the Render
    root is the backend directory. **Verify against the actual service
    settings before changing.**
5.  Set required environment variables in Render:
    -   `MONGODB_URL`
    -   `REDIS_URL`
6.  Confirm `REDIS_URL` is the Redis connection URI, not an HTTPS REST
    URL.
7.  Trigger deploy and inspect build/runtime logs.

## API smoke tests

-   Open the backend root/health endpoint.
-   Open `/docs` and verify Swagger loads.
-   Test `GET /api/jobs`.
-   Test `GET /api/import-history/`.
-   Test `POST /api/import-history/run`.
-   Test task status endpoint after submitting an import.

## If task submission returns HTTP 500

1.  Open Render runtime logs and capture traceback without secrets.
2.  Identify whether failure occurs during `.delay()` (Celery
    broker/config) or during task execution.
3.  Check `REDIS_URL` presence and scheme.
4.  Confirm Celery app reads the expected config.
5.  Check Upstash connectivity/TLS settings.
6.  Redeploy after configuration/code fix and repeat the POST test.

## Safety

Never include the real environment variable values in this document or
paste them into public issues.
