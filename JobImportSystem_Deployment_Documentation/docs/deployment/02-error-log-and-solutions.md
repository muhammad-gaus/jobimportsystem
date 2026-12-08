# 02 --- Deployment Error Log and Solutions

This log includes known issues from the deployment. Some symptoms had
multiple possible causes; avoid claiming a single cause unless the
recorded evidence confirmed it.

## 1. Render build: requirements file not found

**Observed:** Render build command `pip install -r requirements.txt`
failed with "Could not open requirements file ... no such file or
directory".

**Cause:** The build command looked for `requirements.txt` in the
service root, but the dependency file was located elsewhere in the
repository (backend folder).

**Resolution / SOP:** 1. Confirm the repository root and dependency-file
location. 2. Set Render Root Directory to the backend folder if that
matches the project layout, or change the build command to reference the
correct relative path. 3. Ensure the start command imports the app from
the configured root. 4. Redeploy and confirm the build completes.

**Preventive check:** From the repository root, run `ls` and
`find . -name requirements.txt` (Linux/macOS) or
`Get-ChildItem -Recurse -Filter requirements.txt` (PowerShell).

## 2. Celery/Kombu: `No such transport: https`

**Observed:** Celery reported `No such transport: https`.

**Cause:** Redis URL was configured with an HTTP/HTTPS-style URL rather
than a Redis protocol URL, or the wrong Redis endpoint type was used.
Upstash REST endpoint URLs are not Redis broker URLs.

**Resolution:** Use the Upstash Redis connection URI for Redis
clients/Celery, with `redis://` or TLS `rediss://` as appropriate. The
deployed configuration uses `REDIS_URL`.

**SOP:** 1. Open Upstash Redis database details. 2. Copy the Redis
connection URI, not the REST API endpoint. 3. Check that the scheme is
`rediss://` for TLS. 4. Set `REDIS_URL` in the service/EC2 environment.
5. Restart/redeploy the service and verify Celery connects.

## 3. Celery/Kombu: `No such transport: ''` / blank transport

**Observed:** Render task submission produced a 500; traceback included
Kombu `KeyError: 'No such transport: '` while calling `.delay()`.

**Cause:** Celery was initialized with an empty/missing broker URL in
the active runtime configuration. Environment-variable naming/config
wiring was inconsistent at that point.

**Resolution:** Celery app now reads `REDIS_URL` from the project config
and uses it as broker and result backend; local Redis fallback remains
for local development. Render has `MONGODB_URL` and `REDIS_URL`.

**SOP:** 1. Verify `REDIS_URL` exists in Render environment settings. 2.
Verify app config loads that variable. 3. Verify Celery initialization
uses the loaded value rather than an empty variable. 4. Redeploy. 5.
Test `POST /api/import-history/run` and inspect Render logs if it fails.

## 4. Celery with Upstash TLS: worker connection/SSL failure

**Observed:** Worker initially could not connect successfully to the
Upstash `rediss://` endpoint.

**Cause:** TLS connection options were not set correctly for the Redis
broker/result backend.

**Resolution:** `celery_app.py` conditionally configures TLS
verification when the URL begins with `rediss://`: - `broker_use_ssl`
with `ssl_cert_reqs=ssl.CERT_REQUIRED` - `redis_backend_use_ssl` with
`ssl_cert_reqs=ssl.CERT_REQUIRED`

**SOP:** 1. Confirm `REDIS_URL` begins `rediss://`. 2. Confirm the
Celery config contains broker and result-backend SSL settings. 3.
Restart Worker. 4. Confirm logs show a Redis connection and worker
readiness. 5. Run Celery `inspect ping` and expect `pong`.

## 5. Frontend deployed but API fetch fails

**Observed:** Vercel frontend displayed "Failed to fetch"; the frontend
API URL still pointed to localhost.

**Cause:** Browser-hosted Vercel UI cannot reach the developer's local
`127.0.0.1:8000` backend. The API URL was hardcoded for local
development.

**Resolution:** Frontend pages use `process.env.NEXT_PUBLIC_API_URL`
with the Render URL as fallback. Vercel environment variable
`NEXT_PUBLIC_API_URL` was set to the deployed Render API base URL and
the frontend redeployed.

**Affected pages:** - `frontend/app/page.tsx` -
`frontend/app/jobs/page.tsx` - `frontend/app/import-history/page.tsx` -
`frontend/app/failed-records/page.tsx`

**SOP:** 1. Search frontend source for `localhost`, `127.0.0.1:8000`,
and API base URL declarations. 2. Use an environment variable for the
deployed API URL. 3. Add `NEXT_PUBLIC_API_URL` in Vercel project
settings. 4. Redeploy after changing a `NEXT_PUBLIC_` variable. 5. Open
the deployed site and verify jobs, history, and failed-records pages.

## 6. Browser CORS blocking Vercel-to-Render requests

**Observed:** Frontend and API were deployed, but browser requests from
the Vercel domain were blocked by cross-origin policy.

**Cause:** FastAPI CORS allowlist included local development origin but
not the deployed Vercel origin.

**Resolution:** `CORSMiddleware` allowlist was updated to include
localhost and the deployed Vercel domain. Render was redeployed. User
subsequently confirmed the frontend loaded job data without errors.

**SOP:** 1. Read the browser console/network error and identify the
requesting origin. 2. Add the exact trusted frontend origin to FastAPI
`allow_origins`. 3. Keep `allow_credentials=True` only if needed; avoid
wildcard origins with credentials. 4. Redeploy backend. 5. Retest from
the actual deployed frontend domain.

## 7. GitHub push denied by read-only deploy key

**Observed:** EC2 could clone/fetch the repository but could not push
changes.

**Cause:** The GitHub Deploy Key was configured read-only.

**Resolution:** A new SSH key was generated for EC2, added as a
write-enabled Deploy Key, old key removed, and SSH config pointed to the
new key. SSH authentication and `git push origin main` then succeeded.

**SOP:** 1. Confirm the Git remote uses SSH. 2. Check which key SSH is
offering using `ssh -T git@github.com` and `ssh -vT git@github.com` if
needed. 3. Create a dedicated key if the current key has the wrong
permissions. 4. Add only the public key to GitHub; never upload the
private key. 5. Enable write access only if pushes from EC2 are
genuinely required. 6. Configure `~/.ssh/config` to select the intended
key. 7. Test SSH authentication, then test push on the intended branch.

## 8. Vercel commit author email rejected / deployment commit issue

**Observed:** Vercel rejected or could not properly process a commit
authored with an EC2 host-style email address.

**Resolution recorded:** Git author email was changed to a
GitHub-verified email and the commit was pushed again.

**SOP:** 1. Check `git config user.name` and `git config user.email`. 2.
Set a GitHub-verified author email for commits that should be associated
with the account. 3. Amend or create a correctly attributed commit as
appropriate. 4. Push and confirm Vercel recognizes the commit.

**Note:** The exact Vercel error wording was not preserved; this entry
records the troubleshooting outcome.

## 9. EC2 Celery inspection: no nodes replied

**Observed:** `celery inspect` timed out with "No nodes replied within
time constraint".

**Cause:** The inspection command was run before a worker was
available/responding, or connectivity/configuration was not yet healthy.
The exact initial cause was not conclusively recorded.

**Resolution:** After the worker connected and registered its task,
inspection commands succeeded.

**SOP:** 1. Confirm the worker process is running. 2. Inspect worker
logs for Redis connection and readiness. 3. Run
`celery -A app.celery_app:celery_app inspect registered --timeout=20`.
4. Run `celery -A app.celery_app:celery_app inspect ping --timeout=20`.
5. Expect task `tasks.import_jobs` and `pong`.

## 10. Windows Celery executable blocked by Application Control

**Observed locally:** PowerShell reported that `celery.exe` was blocked
by an Application Control policy.

**Resolution recorded:** Deployment moved to the EC2 Linux environment
for running Celery. A specific Windows policy exception was not
documented.

**SOP / workaround:** 1. Do not attempt to bypass organization security
controls. 2. Use an approved Python/virtualenv execution route if
permitted by the policy, or run the worker on the approved Linux host.
3. If local Windows execution is required, ask the device administrator
to review the block.

## 11. Render/Atlas/Upstash connectivity

**Observed:** MongoDB Atlas and Upstash Redis were separately tested
from EC2 and returned successful connectivity results.

**SOP:** - MongoDB: run the project's existing Python connection test
and expect a successful `admin.command('ping')`. - Redis: use
`Redis.from_url(REDIS_URL)` and expect `ping()` to return `True`. - If
either fails, check URI type, credentials, Atlas IP access list, Redis
TLS scheme, DNS/network access, and environment variable presence. Do
not expose secrets in the output.

## 12. EC2 Worker and Beat are manually launched

**Observed/current operational concern:** Worker and Beat were running
in separate SSH terminals. Automatic restart after EC2 reboot had been
postponed and is not yet confirmed complete.

**Recommended SOP:** Configure two systemd services, one for Worker and
one for Beat; enable both at boot; stop manually launched copies before
starting systemd copies; validate with `systemctl status`, `journalctl`,
and a reboot test.

**Status:** systemd configuration and reboot verification remain
pending/unverified in the captured deployment record.
