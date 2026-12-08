# 01 --- Deployment Architecture and Prerequisites

## Architecture

Vercel hosts the Next.js UI. The UI calls the FastAPI service hosted on
Render. FastAPI reads/writes MongoDB Atlas and submits Celery tasks
through Upstash Redis. The Celery Worker and Beat run on an Ubuntu EC2
instance.

## Components

  Component       Hosting          Role
  --------------- ---------------- -------------------------------------
  Next.js         Vercel           Dashboard and pages
  FastAPI         Render           REST API
  MongoDB         Atlas            Jobs, import history, import errors
  Redis           Upstash          Celery broker and result backend
  Celery Worker   AWS EC2 Ubuntu   Executes import task
  Celery Beat     AWS EC2 Ubuntu   Hourly task scheduling
  Git             GitHub `main`    Source and deployment trigger

## Key configuration names (values intentionally omitted)

-   `MONGODB_URL`: MongoDB Atlas connection URI
-   `REDIS_URL`: Upstash Redis TLS URI, expected to use `rediss://`
-   `NEXT_PUBLIC_API_URL`: public API URL used by the frontend

## Prerequisites

-   GitHub repository and deployment access
-   Render service configured to build/install the backend dependencies
-   Vercel project connected to the frontend/repository
-   Atlas database user and network access rules configured
-   Upstash Redis database and TLS connection URI
-   EC2 Ubuntu instance, Python virtual environment, repository
    checkout, and SSH access
-   `.env` on EC2 at the project root; application config loads it by
    absolute project-root path

## Security

Do not paste or publish real connection strings, passwords, SSH private
keys, API tokens, or environment values in docs, logs, screenshots, or
Git commits. Document variable names and safe redacted examples only.
