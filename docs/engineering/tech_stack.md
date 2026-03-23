# Technology Stack

## Backend
- Python (FastAPI)
- PostgreSQL — primary transactional store (tenants, users, batches, matches, exceptions, config, audit). Source of truth for reconciliation state.
- Redis — caching, rate limiting, session or job state. Not source of truth.
- Kafka — async events (e.g. batch completed, file ingested) for decoupling and future consumers. Optional for MVP.

## Frontend
- React
- TypeScript
- Tailwind CSS

## Infrastructure
- Docker
- Kubernetes
- Terraform

## Storage
- **PostgreSQL** — All core entities (see [Data models](../data/data_models.md)). Use for transactional and query workload.
- **Object storage** (e.g. S3-compatible) — Raw and normalized ingested files. Referenced by file metadata in Postgres.
- **MongoDB** — Optional; use only if a specific feature needs a flexible document store (e.g. partner-specific payloads). Default: use Postgres for all application data.
