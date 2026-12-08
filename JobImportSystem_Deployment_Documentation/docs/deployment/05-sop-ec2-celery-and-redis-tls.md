# 05 --- SOP: EC2 Celery Worker/Beat and Upstash Redis TLS

## EC2 project layout

Project: `/home/ubuntu/JobImportSystem` Backend working directory:
`/home/ubuntu/JobImportSystem/backend` Virtualenv:
`/home/ubuntu/JobImportSystem/backend/.venv` Project `.env`:
`/home/ubuntu/JobImportSystem/.env`

The application config loads `.env` from the project root. Keep the file
private and excluded from Git.

## Preflight

``` bash
cd ~/JobImportSystem
git status
ls -l backend/.venv/bin/celery
ls -l .env
grep -nE 'broker_url|result_backend|beat_schedule|ssl_cert_reqs' backend/app/celery_app.py
```

## Redis connectivity

From backend directory with virtualenv active:

``` bash
cd ~/JobImportSystem/backend
source .venv/bin/activate
python -c "from app.config import REDIS_URL; from redis import Redis; r=Redis.from_url(REDIS_URL); print('Redis PING:', r.ping())"
```

Expected: `Redis PING: True`. Do not print the full URI or credentials.

## MongoDB connectivity

``` bash
python -c "from app.database import client; print('MongoDB connection:', client.admin.command('ping'))"
```

Expected: successful ping response.

## Worker

``` bash
celery -A app.celery_app:celery_app worker --loglevel=info --pool=solo
```

Expected: Redis connection and worker ready. Use the known-tested
`--pool=solo` setting unless deliberately tested otherwise.

## Beat

``` bash
celery -A app.celery_app:celery_app beat --loglevel=info
```

Expected: scheduler starts and logs the hourly import schedule.

## Worker inspection

``` bash
celery -A app.celery_app:celery_app inspect registered --timeout=20
celery -A app.celery_app:celery_app inspect ping --timeout=20
```

Expected: `tasks.import_jobs` registered and `pong`.

## systemd status

The project intends to use: - `celery-worker.service` -
`celery-beat.service`

**Not yet verified in the captured record:** unit files created,
enabled, started, and confirmed after reboot. Once configured:

``` bash
sudo systemctl daemon-reload
sudo systemctl enable celery-worker celery-beat
sudo systemctl start celery-worker celery-beat
sudo systemctl status celery-worker celery-beat
sudo journalctl -u celery-worker -n 50 --no-pager
sudo journalctl -u celery-beat -n 50 --no-pager
```

Before starting systemd units, stop manually running Worker and Beat to
avoid duplicate processes and duplicate scheduled imports.


## Current systemd status

As of the latest deployment check, the EC2 systemd units are named `celery-worker.service` and `celery-beat.service`. Both have been enabled and started, and both were confirmed active/running with `systemctl status`.

**Automatic startup after an EC2 reboot has not yet been verified.** Do not consider reboot recovery fully verified until the instance is rebooted and both services are checked again.

Check their status with:

```bash
sudo systemctl status celery-worker --no-pager
sudo systemctl status celery-beat --no-pager
sudo systemctl is-enabled celery-worker
sudo systemctl is-enabled celery-beat
```
