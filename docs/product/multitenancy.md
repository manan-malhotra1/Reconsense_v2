# Multitenancy — PRD

## Goal

Support multiple tenants on the same deployment with strict data isolation: each tenant sees only their own batches, exceptions, users, and config. Auth and all queries are tenant-scoped.

## Scope

- **In scope:** Tenant entity; all core data (users, batches, exceptions, matches, config, audit) scoped by `tenant_id`. Login and API resolve tenant from user (or context); every read/write filters by tenant. No cross-tenant access.
- **Out of scope:** Tenant-specific branding (future); tenant provisioning UI (can be minimal for MVP); usage-based billing (future).

## Key behaviors / acceptance criteria

- Every API request that touches data has a resolved tenant (from auth/session). Backend never returns or updates another tenant’s data.
- Data model and queries consistently use `tenant_id`; see [Data model](../data/data_models.md). Architecture: [Service architecture](../architecture/service_architecture.md) (multi-tenancy).
- New tenant onboarding (manual or API) creates tenant and optionally admin user; no shared default data.

## References

- **Architecture:** [Service architecture](../architecture/service_architecture.md) (Multi-tenancy).
- **Data model:** [Tenant](../data/data_models.md#tenant); all other entities reference `tenant_id`.
- **Product:** [Authentication](./authentication.md) (tenant resolved at login).
