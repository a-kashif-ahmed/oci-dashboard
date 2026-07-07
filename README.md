# OCI Management Platform

A mini cloud-management console: FastAPI + OCI Python SDK on the backend,
React + TypeScript + Tailwind on the frontend, MySQL for persistence,
all wired together with Docker Compose and Nginx.

This build ships in **mock mode**: every "OCI" call is served from
realistic in-memory data, so the whole stack runs with zero cloud
credentials. Flip one config flag later to hit real OCI.

## What's included (MVP scope)

- JWT auth with role-based access (admin / developer / viewer)
- Dashboard with live-updating charts (CPU, memory, cost estimate, alerts)
- Compute manager: list / create / start / stop / restart / delete instances
- Monitoring: CPU / memory / disk time series
- Audit logging: every login and compute action is recorded and viewable
- Fully dockerized: `docker compose up` gives you the whole stack

Not yet built (see "Next steps" below): storage, networking, IAM,
automation scripts, notifications — the stretch modules from the spec.

## Quickstart

```bash
git clone <your-repo>
cd oci-platform
docker compose up --build
```

Then open **http://localhost** and sign in with one of the seeded demo
accounts:

| Username | Password   | Role      |
|----------|-----------|-----------|
| admin    | admin123  | admin     |
| dev      | dev123    | developer |
| viewer   | viewer123 | viewer    |

The FastAPI backend also has interactive docs at
**http://localhost:8000/docs** once you run it directly (see below).

## Running without Docker (for development)

Backend:
```bash
cd server
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
# point DATABASE_URL at a local MySQL, or swap to sqlite for quick testing
uvicorn app.main:app --reload
```

Frontend:
```bash
cd client
npm install
npm run dev
# set VITE_API_URL=http://localhost:8000 in a .env file so it doesn't
# rely on the nginx /api proxy
```

## Switching from mock data to real OCI

1. Install and configure the OCI CLI (`oci setup config`) so
   `~/.oci/config` exists, or mount it into the `server` container.
2. In `server/.env`, set:
   ```
   OCI_MOCK_MODE=false
   OCI_COMPARTMENT_ID=ocid1.compartment.oc1..xxxxx
   ```
3. `ComputeService` and `MonitoringService` in
   `server/app/compute/service.py` and `server/app/monitoring/service.py`
   already contain the real OCI SDK call shapes (`list_instances`,
   `instance_action`, `summarize_metrics_data`, etc.) — some are stubbed
   with `NotImplementedError` where the exact request body depends on
   your tenancy (e.g. `create_instance`'s `LaunchInstanceDetails`). Fill
   those in against the OCI SDK docs for your use case.

## Architecture

```
React (Vite/TS)  --->  Nginx (reverse proxy)  --->  FastAPI
                                                        |
                                              OCI SDK wrapper layer
                                        (ComputeService, MonitoringService)
                                                        |
                                              Oracle Cloud Infrastructure
                                                        |
                                                      MySQL
```

The wrapper pattern (`ComputeService`, `MonitoringService`) means the
router and frontend never touch the OCI SDK directly — swap mock/real
mode in one place.

## Next steps (stretch scope from the original spec)

- Storage module (buckets, volumes, snapshots)
- Networking module (VCN, subnets, load balancers)
- IAM module (users, groups, policies, compartments)
- Automation module (backup/cleanup/deploy scripts triggered from the UI)
- Notifications (email/Slack/webhook)
- Real cost estimator, SSH-in-browser, Terraform integration
