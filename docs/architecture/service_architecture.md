# Service architecture

High-level structure of ReconSense services and boundaries.

---

## Overview

ReconSense is structured as a **frontend + backend** system with clear separation. The backend handles ingestion, matching, exception management, and audit; the frontend provides dashboards, batch and exception workflows, and reporting.

---

## Service boundaries

### Frontend (UI)

- **Responsibility:** Dashboards, recon batch selection, exception list and resolution UI, reports, ingestion triggers (e.g. upload).
- **Does not:** Run matching logic, persist transactions, or make reconciliation decisions.
- **Communicates with:** Backend via REST (and optionally WebSocket for real-time updates).

### Backend (API + workers)

- **API layer:** REST endpoints for auth, batches, exceptions, ingestion, config, audit. Thin handlers; delegates to services.
- **Ingestion service:** Accepts files (upload or from scheduled/source triggers), validates, normalizes, stores raw and normalized data. Emits events for “file ready” to trigger reconciliation.
- **Matching engine:** Consumes source and target data (per batch/config), applies [matching rules](../domain/matching_rules.md) and [tolerance logic](../domain/tolerance_logic.md), produces matches and exceptions. Stateless per run; reads from storage, writes match results and exceptions.
- **Exception service:** Manages exception lifecycle per [exception workflow](../domain/exception_workflow.md). State transitions, maker-checker, resolution persistence. Used by API and (if needed) by background jobs.
- **Recon batch / orchestration:** Manages batch lifecycle (created → ingestion → matching → exception handling). Coordinates retries, state, and triggers (e.g. run matching after ingestion).
- **Audit service:** Writes immutable audit events for user actions, batch runs, exception resolutions. Consumed by reporting and compliance.

---

## Data stores (by concern)

- **PostgreSQL:** Primary transactional data — tenants, users, recon batches, matches, exceptions, resolution records, config (rules, tolerances). Source of truth for reconciliation state.
- **Object storage (e.g. S3-compatible):** Raw and normalized files (ingested CSVs, exports). Referenced by batch and file metadata in Postgres.
- **Redis:** Caching, rate limiting, session or job state if needed. Not source of truth.
- **Kafka (or equivalent):** Async events (e.g. file ingested, batch completed) for decoupling and future consumers (analytics, alerts). Optional for MVP.
- **MongoDB (optional):** Only if used for a specific use case (e.g. flexible document store for partner-specific payloads). Default behavior and core entities live in Postgres; see [Tech stack](../engineering/tech_stack.md).

---

## Layering (backend)

- **HTTP/Transport** → **API handlers** → **Application services** (ingestion, matching, exception, batch, audit) → **Domain** (rules, tolerance, workflow logic) → **Data access** (repositories, persistence).
- Dependencies point inward: no domain or data layer depending on HTTP or external adapters.
- Business logic lives in services and domain; handlers only parse request, call service, return response.

---

## Multi-tenancy

- Tenant isolation at data layer: all queries scoped by tenant (e.g. `tenant_id`). No cross-tenant data access.
- Auth and identity resolve tenant; API and services use tenant context for every operation.
- See [Multitenancy PRD](../product/multitenancy.md) for product scope.

---

## Diagrams

See [diagrams/](./diagrams/) for visual system and data-flow diagrams when added.
