# Job Import System

A full-stack application that automatically fetches remote job listings from the Jobicy RSS feed, stores them in MongoDB, and presents them through a real-time monitoring dashboard.

See [docs/architecture.md](docs/architecture.md) for a detailed technical breakdown.

---

## Key Features

- Automated hourly job imports via Celery Beat
- Manual import trigger through the REST API
- Duplicate detection using a unique index on `external_id`
- Per-run import logs tracking fetched, new, updated, and failed counts
- Failed-record capture with full error details
- Next.js dashboard with dark mode, search, pagination, and table/card views
- Live import status polling via Celery task IDs

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Python 3.12, FastAPI 0.162, Uvicorn |
| Task queue | Celery 5.6, Celery Beat |
| Message broker / result backend | Redis 7 (local) / Upstash Redis TLS (cloud) |
| Database | MongoDB 8 (local) / MongoDB Atlas (cloud) |
| Local infra | Docker Compose |
| Cloud hosting | Vercel (frontend), Render (backend API), AWS EC2 (Celery workers) |

---

## Project Structure

```
importsystem-cloud/
├── backend/
│   ├── app/
│   │   ├── models/          # Pydantic models: Job, ImportLog
│   │   ├── routes/          # FastAPI routers: job_routes, import_routes
│   │   ├── services/        # Business logic: xml_parser, import_processor,
│   │   │                    #   import_service, job_service
│   │   ├── tasks/           # Celery task: import_jobs_task
│   │   ├── celery_app.py    # Celery + Beat schedule configuration
│   │   ├── config.py        # Env var loading, Jobicy feed URLs
│   │   ├── database.py      # MongoDB client, unique index setup
│   │   └── main.py          # FastAPI app, CORS, router registration
│   ├── tests/               # Automated pytest tests (8 tests)
│   ├── test_failed_record_db.py  # Manual DB smoke test script
│   ├── test_jobicy.py            # Manual feed inspection script
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── components/      # AppShell, Sidebar, StatusBadge, etc.
│   │   ├── lib/             # config.ts, types.ts, useFetch.ts
│   │   ├── jobs/            # /jobs page
│   │   ├── import-history/  # /import-history page
│   │   ├── failed-records/  # /failed-records page
│   │   └── page.tsx         # Dashboard (/)
│   ├── package.json
│   └── next.config.ts
├── docs/
│   └── architecture.md
├── .env.example
├── docker-compose.yml
└── deploy.txt
```

---

## Prerequisites

- Python 3.12
- Node.js LTS and npm
- Docker Desktop (for local MongoDB and Redis)
- Git

---

## Local Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd importsystem-cloud
```

### 2. Create the environment file

```bash
# Linux/macOS
cp .env.example .env

# Windows
copy .env.example .env
```

Edit `.env` in the project root:

```
MONGODB_URL=mongodb://localhost:27017
REDIS_URL=redis://localhost:6380/0
```

> Never commit `.env` to version control.

### 3. Start MongoDB and Redis

```bash
docker compose up -d
docker compose ps
```

- MongoDB → `localhost:27017`
- Redis → `localhost:6380` (maps to container port 6379)

### 4. Set up the Python virtual environment

```bash
cd backend
python -m venv .venv

# Windows
.\.venv\Scripts\Activate.ps1

# Linux/macOS
source .venv/bin/activate

pip install -r requirements.txt
```

### 5. Start the FastAPI backend

```bash
# From backend/ with venv activated
python -m uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs

### 6. Start the Celery worker

Open a new terminal, activate the venv, then:

```bash
celery -A app.celery_app:celery_app worker --loglevel=info --pool=solo
```

> `--pool=solo` is required on Windows because the default prefork pool is not supported.

### 7. Start Celery Beat (scheduled imports)

Open another new terminal, activate the venv, then:

```bash
celery -A app.celery_app:celery_app beat --loglevel=info
```

Beat triggers an import at the top of every hour automatically.

### 8. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard: http://localhost:3000

### 9. Verify the setup

1. Open http://127.0.0.1:8000/docs — Swagger UI loads.
2. Open http://localhost:3000 — Dashboard loads.
3. In Swagger, call `POST /api/import-history/run` to trigger a manual import.
4. Watch the Celery worker terminal for task execution logs.
5. Refresh the dashboard to see import results.

---

## Environment Variables

| Variable | Purpose | Example (local) |
|---|---|---|
| `MONGODB_URL` | MongoDB connection string | `mongodb://localhost:27017` |
| `REDIS_URL` | Redis connection string (broker + result backend) | `redis://localhost:6380/0` |

In production, `REDIS_URL` starts with `rediss://` (TLS). The application detects this automatically and enables TLS certificate verification.

The frontend API base URL is hardcoded in `frontend/app/lib/config.ts` and must be updated to point to the deployed backend URL before deploying the frontend.

---

## API Documentation

Interactive Swagger UI is available at `/docs` when the backend is running.

### Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health check — confirms the API is running |
| `GET` | `/api/health` | Structured health check response |
| `GET` | `/api/jobs/` | List all imported jobs |
| `GET` | `/api/jobs/{external_id}` | Get a single job by its external ID |
| `GET` | `/api/import-history/` | List the last 50 import runs (newest first) |
| `POST` | `/api/import-history/run` | Trigger a background import job |
| `GET` | `/api/import-history/status/{task_id}` | Poll Celery task status by task ID |
| `GET` | `/api/import-history/errors` | List the last 100 failed records |

### Example responses

**GET /api/jobs/**
```json
{
  "total": 142,
  "jobs": [
    {
      "external_id": "12345",
      "title": "Python Developer",
      "company": "Acme Corp",
      "category": "data-science",
      "location": "Remote",
      "description": "...",
      "job_url": "https://jobicy.com/jobs/12345",
      "source": "jobicy",
      "created_at": "2025-01-01T10:00:00Z",
      "updated_at": "2025-01-01T10:00:00Z"
    }
  ]
}
```

**POST /api/import-history/run**
```json
{
  "message": "Job import task submitted successfully",
  "task_id": "abc123-...",
  "task_status": "submitted"
}
```

**GET /api/import-history/status/{task_id}**
```json
{
  "task_id": "abc123-...",
  "task_status": "SUCCESS",
  "task_result": {
    "total_fetched": 50,
    "total_imported": 48,
    "new_jobs": 10,
    "updated_jobs": 38,
    "failed_jobs": 2,
    "status": "completed_with_errors"
  }
}
```

---

## Running Tests

### Backend (pytest)

```bash
cd backend
# Activate venv first
pytest
```

8 automated tests cover:

- `tests/test_xml_parser.py` — XML field extraction, duplicate removal, invalid XML handling, HTTP request errors (4 tests)
- `tests/test_import_processor.py` — new job counting, updated job counting, failed job counting, feed error handling (4 tests)

All tests use `monkeypatch` to mock external dependencies (HTTP calls, MongoDB). No live database or network connection is required.

### Manual smoke test scripts

These are standalone scripts, not part of the pytest suite:

```bash
# Test failed-record DB write (requires live MongoDB)
python test_failed_record_db.py

# Inspect the live Jobicy RSS feed
python test_jobicy.py
```

### Frontend lint and build check

```bash
cd frontend
npm run lint
npm run build
```

---

## Cloud Deployment

The production environment uses:

| Component | Service |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |
| Message broker | Upstash Redis (TLS, `rediss://`) |
| Celery worker + Beat | AWS EC2 (Ubuntu) |

See [docs/architecture.md](docs/architecture.md) for the full cloud architecture diagram and detailed setup steps. The complete step-by-step deployment guide is also in `deploy.txt`.

### Summary of cloud setup steps

1. Create a MongoDB Atlas cluster and copy the connection string.
2. Create an Upstash Redis database and copy the TLS URL (`rediss://...`).
3. Deploy the backend to Render:
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Set `MONGODB_URL` and `REDIS_URL` environment variables.
4. Update `frontend/app/lib/config.ts` with the Render backend URL.
5. Deploy the frontend to Vercel with root directory set to `frontend`.
6. Launch an Ubuntu EC2 instance, clone the repo, install dependencies, and run the Celery worker and Beat with `nohup` or a systemd service.

---

## Live Deployment

- **Frontend dashboard:** https://jobimportsystem-pi.vercel.app
- **Backend API:** https://jobimportsystem-g9j6.onrender.com
- **API documentation (Swagger):** https://jobimportsystem-g9j6.onrender.com/docs

---

## Frontend Pages

| Route | Description |
|---|---|
| `/` | Dashboard — summary metrics and the 5 most recent import runs |
| `/jobs` | All Jobs — searchable, paginated table and card views |
| `/import-history` | Import History — timeline of all import runs with breakdown bars |
| `/failed-records` | Failed Records — individual records that failed validation or processing |

---

## Quick Reference Commands

```bash
# Docker (project root)
docker compose up -d
docker compose ps
docker compose down

# Backend (backend/ with venv activated)
python -m uvicorn app.main:app --reload
celery -A app.celery_app:celery_app worker --loglevel=info --pool=solo
celery -A app.celery_app:celery_app beat --loglevel=info
pytest

# Frontend (frontend/)
npm install
npm run dev
npm run build
npm run lint
```

---

## Troubleshooting

**MongoDB connection refused**
- Confirm Docker Desktop is running: `docker compose ps`
- Restart containers: `docker compose down && docker compose up -d`
- Verify `MONGODB_URL` in `.env` matches the Docker port (`27017`).

**Redis connection refused**
- Same as above — check `docker compose ps` and verify `REDIS_URL` uses port `6380`.

**Celery worker not receiving tasks**
- Ensure the worker is started from the `backend/` directory with the venv activated.
- On Windows, always use `--pool=solo`.
- Confirm Redis is reachable: the worker startup log shows the broker URL.

**Celery Beat not triggering imports**
- Beat must run as a separate process from the worker.
- Check that the task name in `beat_schedule` (`tasks.import_jobs`) matches the `@celery_app.task(name=...)` decorator in `import_tasks.py`.

**Frontend shows "Request failed" errors**
- Confirm the backend is running and accessible.
- Check that `frontend/app/lib/config.ts` points to the correct API URL.
- In production, verify the Render backend URL is correct and the service is not sleeping (free tier spins down after inactivity).

**CORS errors in the browser**
- The allowed origins in `backend/app/main.py` must include the exact frontend URL (including protocol and domain, no trailing slash).

**`pytest` import errors**
- Run `pytest` from the `backend/` directory, not the project root.
- Ensure the venv is activated before running tests.
