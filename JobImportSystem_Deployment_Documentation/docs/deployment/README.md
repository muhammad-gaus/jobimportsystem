# Job Import System --- Deployment Documentation

This folder records deployment troubleshooting, configuration,
operational SOPs, and validation for the Job Import System.

## Deployment architecture

-   Frontend: Next.js --- Vercel
-   Backend/API: FastAPI --- Render
-   Database: MongoDB Atlas
-   Broker/result backend: Upstash Redis over TLS (`rediss://`)
-   Background processing: Celery Worker + Celery Beat --- AWS EC2
    Ubuntu
-   Source control: GitHub repository, `main` branch

## Documents

1.  `01-deployment-architecture-and-prerequisites.md`
2.  `02-error-log-and-solutions.md`
3.  `03-sop-backend-render-and-environment.md`
4.  `04-sop-frontend-vercel-and-cors.md`
5.  `05-sop-ec2-celery-and-redis-tls.md`
6.  `06-sop-github-deploy-key-and-git.md`
7.  `07-validation-monitoring-and-recovery.md`

## Important

This documentation is based on the deployment troubleshooting captured
in the project conversation. Items whose final state or exact root cause
was not verified are marked **Verify / Unknown**. Secret values,
passwords, tokens, and full connection strings are intentionally
excluded. Never commit `.env` or credentials to Git.
