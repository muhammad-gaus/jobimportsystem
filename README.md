# Job Import System

A full-stack job ingestion and monitoring application that collects job listings from Jobicy RSS/XML feeds, validates and stores them in MongoDB, and displays import activity through a Next.js dashboard.

> **Project status:** Portfolio-ready trial project. The core import pipeline and frontend dashboard have been implemented, locally tested, and deployed. The project is intended as a focused portfolio demonstration rather than a hardened commercial production system.

## Features

### Backend
- Fetches job listings from multiple configured Jobicy RSS/XML feeds.
- Parses XML and maps feed data into the application's job model.
- Removes duplicate job IDs within each import batch.
- Validates records using Pydantic.
- Inserts new jobs and updates existing jobs using `external_id`.
- Runs imports asynchronously using Celery and Redis.
- Uses Celery Beat for scheduled hourly imports.
- Stores jobs, import history, and individual failed-record details in MongoDB.
- Reports feed and validation errors through import status and error records.

### Frontend
- Dashboard with total, new, updated, and failed job metrics.
- All Jobs page with search and client-side pagination.
- Import History page.
- Failed Records page.
- Navigation between dashboard sections.

## Live Deployment

- **Frontend dashboard:** https://job-import-system-amber.vercel.app
- **Backend API:** https://jobimportsystem.onrender.com
- **API documentation (Swagger):** https://jobimportsystem.onrender.com/docs

The production application uses Vercel for the frontend, Render for the FastAPI API, MongoDB Atlas for persistent storage, Upstash Redis as the Celery broker/result backend, and AWS EC2 Ubuntu to run Celery Worker and Beat.

For detailed cloud deployment instructions, troubleshooting records, operational procedures, monitoring, and recovery steps, see **[Deployment Documentation](docs/deployment/README.md)**.

## Architecture

```mermaid
flowchart TD
    A[Jobicy RSS/XML Feeds] --> B[Celery Worker]
    B --> C[XML Parser]
    C --> D[Duplicate Removal]
    D --> E[Pydantic Validation]
    E --> F[Job Import Processor]
    F --> G[(MongoDB: jobs)]
    F --> H[(MongoDB: import_logs)]
    F --> I[(MongoDB: import_errors)]

    J[Next.js Dashboard] --> K[FastAPI]
    K --> L[Redis Broker]
    L --> B
    M[Celery Beat] --> L
```

### Main components

| Component | Responsibility |
|---|---|
| Next.js | Frontend dashboard |
| FastAPI | REST API |
| Celery | Background import processing |
| Celery Beat | Schedules periodic import tasks |
| Redis | Celery broker and result backend |
| MongoDB | Stores jobs, import history, and failed records |
| Pydantic | Validates incoming job data |
| Jobicy feeds | External job listing source |

## Technology stack

- **Backend:** Python, FastAPI, Pydantic
- **Background processing:** Celery, Celery Beat, Redis
- **Database:** MongoDB, PyMongo
- **Feed processing:** Requests, ElementTree, RSS/XML
- **Frontend:** Next.js, React, TypeScript
- **Infrastructure / local services:** Docker Compose
- **Testing:** pytest, frontend lint and production build
- **Cloud deployment:** Vercel, Render, MongoDB Atlas, Upstash Redis, AWS EC2

## Project structure

```text
JobImportSystem/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── celery_app.py
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── tasks/
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── app/
│   ├── public/
│   ├── package.json
│   └── README.md
├── docs/
│   └── deployment/
│       ├── README.md
│       ├── 01-deployment-architecture-and-prerequisites.md
│       ├── 02-error-log-and-solutions.md
│       ├── 03-sop-backend-render-and-environment.md
│       ├── 04-sop-frontend-vercel-and-cors.md
│       ├── 05-sop-ec2-celery-and-redis-tls.md
│       ├── 06-sop-github-deploy-key-and-git.md
│       └── 07-validation-monitoring-and-recovery.md
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Requirements

- Python 3.12
- Node.js and npm
- Docker Desktop
- Git
- Internet access to fetch the external Jobicy feeds

## Local setup

The commands below assume the project is located at:

```powershell
C:\newfolder\JobImportSystem
```

### 1. Configure environment variables

Create a `.env` file in the project root, next to `docker-compose.yml`, using `.env.example` as a reference. Add the values required by your local backend configuration.

Do not commit `.env` or secrets to GitHub. Keep `.env.example` limited to safe example values.

### 2. Start MongoDB and Redis

Open PowerShell:

```powershell
cd C:\newfolder\JobImportSystem
docker compose up -d
docker compose ps
```

MongoDB is exposed on host port `27017`. Redis is exposed on host port `6380` and maps to container port `6379`.

### 3. Start the FastAPI backend

Open a separate PowerShell terminal:

```powershell
cd C:\newfolder\JobImportSystem\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload
```

If you have not created the virtual environment yet:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Open Swagger documentation:

http://127.0.0.1:8000/docs

### 4. Start the Celery worker

Open another PowerShell terminal:

```powershell
cd C:\newfolder\JobImportSystem\backend
.\.venv\Scripts\Activate.ps1
celery -A app.celery_app:celery_app worker --loglevel=info --pool=solo
```

Wait until the worker reports that it is ready.

### 5. Start Celery Beat

Open another PowerShell terminal:

```powershell
cd C:\newfolder\JobImportSystem\backend
.\.venv\Scripts\Activate.ps1
celery -A app.celery_app:celery_app beat --loglevel=info
```

### 6. Start the frontend

Open another PowerShell terminal:

```powershell
cd C:\newfolder\JobImportSystem\frontend
npm install
npm run dev
```

Open the dashboard:

http://localhost:3000

## Frontend pages

| Page | Purpose |
|---|---|
| Dashboard (`/`) | Summary metrics and recent import history |
| All Jobs (`/jobs`) | Job listing, search, and client-side pagination |
| Import History (`/import-history`) | Previous import runs and their results |
| Failed Records (`/failed-records`) | Individual records that failed validation or processing |

The current All Jobs page uses client-side pagination. Backend pagination is not part of the current project scope.

## API endpoints

Use Swagger at http://127.0.0.1:8000/docs to inspect the live API definitions and schemas.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/jobs/` | Retrieve stored jobs |
| GET | `/api/import-history/` | Retrieve import history and statistics |
| POST | `/api/import-history/run` | Submit a background import |
| GET | `/api/import-history/status/{task_id}` | Check a Celery task's status/result |
| GET | `/api/import-history/errors` | Retrieve failed-record information |

### Trigger a manual import

1. Open Swagger: http://127.0.0.1:8000/docs.
2. Find `POST /api/import-history/run`.
3. Select **Try it out**, then **Execute**.
4. The API responds with a task ID and submission status.
5. Check the Celery worker logs for task execution.
6. Refresh the import history endpoint or dashboard to see the final result.

A successful submission response means the task was queued; the final outcome is shown after the worker processes it.

## MongoDB collections

| Collection | Contents |
|---|---|
| `jobs` | Imported job listings |
| `import_logs` | Import start/end times, status, counts, and error summary |
| `import_errors` | Individual failed records and associated error details |

Jobs are matched using `external_id`. A new ID creates a new record; an existing ID updates the stored record.

## Testing and verification

The project has been checked through:

- **Backend automated tests:** 8 tests passed.
- **Frontend lint:** passed.
- **Frontend production build:** passed.
- **Manual workflow:** Docker services, FastAPI, Celery worker, Celery Beat, frontend, and a live import were run and checked.
- **Error handling:** invalid feed and invalid job data scenarios were tested and then restored.

One verified live import returned:

| Fetched | Imported | New | Updated | Failed | Status |
|---:|---:|---:|---:|---:|---|
| 759 | 759 | 0 | 759 | 0 | completed |

The counts can change as the external feeds change. Zero new jobs and 759 updated jobs was expected for that run because those records were already in the database.

## Useful commands

Run Docker commands from the project root:

```powershell
docker compose up -d
docker compose ps
docker compose down
```

Run backend commands from the `backend` folder with the virtual environment activated:

```powershell
python -m uvicorn app.main:app --reload
celery -A app.celery_app:celery_app worker --loglevel=info --pool=solo
celery -A app.celery_app:celery_app beat --loglevel=info
pytest
```

Run frontend commands from the `frontend` folder:

```powershell
npm run dev
npm run lint
npm run build
```

## Scope and possible future improvements

This project is a focused portfolio exercise, not a hardened commercial production system. The core import workflow and dashboard are implemented. Further work such as authentication, advanced monitoring, or backend pagination can be considered separately.

## License

No license has been added yet. Add a `LICENSE` file if you intend to distribute the project as open source.
