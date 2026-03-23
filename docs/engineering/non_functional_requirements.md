# Non-functional requirements (NFRs)

Targets for performance, availability, and recoverability. Use for capacity planning, SLAs, and operational runbooks. Adjust values per environment (e.g. stricter for production).

---

## 1. Latency

| Scenario | Target | Notes |
|----------|--------|------|
| **API — read (single resource)** | p95 ≤ 200 ms, p99 ≤ 500 ms | e.g. GET batch, GET exception. Excludes heavy list/aggregations. |
| **API — write (single resource)** | p95 ≤ 500 ms, p99 ≤ 1 s | e.g. POST file, PATCH exception state. |
| **API — list with filters** | p95 ≤ 1 s, p99 ≤ 2 s | e.g. list exceptions, list batches. Pagination required; default page size capped. |
| **Dashboard load (summary KPIs)** | p95 ≤ 2 s | Includes match rate, exception count, ingestion status. Use caching where appropriate. |
| **CFO dashboard / revenue report** | p95 ≤ 3 s | Aggregations by LOB/partner/period; pre-compute or cache if needed. |
| **Matching run (batch)** | Depends on batch size | Target: process N transactions in &lt; T (e.g. 10k rows in &lt; 5 min). Document per batch size tier. |

---

## 2. Throughput

| Scenario | Target | Notes |
|----------|--------|------|
| **API requests** | X req/s per tenant (TBD) | Rate limits per tenant and per user; see API contract. |
| **File ingestion** | Y files/min per tenant (TBD) | Validate + store; size limit per file (e.g. 50 MB). |
| **Matching** | Z transactions/min per batch (TBD) | Scale workers horizontally; Kafka/queue for async. |
| **Concurrent users** | Support N concurrent (TBD) | Per tenant or global; drive load tests. |

*Replace X, Y, Z, N with numbers when capacity is defined.*

---

## 3. Availability

| Metric | Target | Notes |
|--------|--------|------|
| **Uptime (API + UI)** | 99.5% monthly | Excludes planned maintenance (communicated in advance). |
| **Degraded mode** | Read-only acceptable under incident | Writes (ingestion, matching, exception resolution) can be delayed; reads (dashboard, reports) preferred. |
| **Planned maintenance** | Off-hours; max 4 h/month | Or blue-green with minimal downtime. |

---

## 4. Data retention

| Data | Retention | Notes |
|------|-----------|-------|
| **Audit logs** | Min 7 years (or per regulation) | Append-only; archive to cold storage after hot retention (e.g. 1 year). |
| **Transactional data (batches, matches, exceptions)** | Per tenant config (e.g. 2–7 years) | Soft delete or archive; support legal hold. |
| **Ingested files (raw/normalized)** | Per tenant config (e.g. 1–3 years) | Object storage; lifecycle policies. |
| **Sessions / caches** | Ephemeral | No persistence requirement. |

---

## 5. Recovery (RTO / RPO)

| Metric | Target | Notes |
|--------|--------|-------|
| **RPO (Recovery Point Objective)** | ≤ 1 hour | Max acceptable data loss. Backups (DB, critical state) at least hourly; transaction log shipping or continuous backup preferred. |
| **RTO (Recovery Time Objective)** | ≤ 4 hours | Max time to restore service after a major outage. Restore from backup, rebuild from infra-as-code. |
| **Backups** | Daily full + continuous/hourly incremental | DB and config; test restore periodically. |
| **Disaster recovery** | Documented in [DR runbook](runbooks/disaster_recovery.md) | Secondary region or backup region; failover procedure. |

---

## 6. Scalability

- **Horizontal:** Stateless API and workers; scale by adding instances. Database and queue (Kafka) scale per provider best practices.
- **Tenancy:** Single deployment supports multiple tenants; no hard-coded tenant limit. Performance isolation (e.g. per-tenant rate limits, connection pools) as needed.
- **Data growth:** Partitioning and archival strategy for audit and transaction tables so that query and backup times remain within NFRs as data grows.

---

## 7. Security and compliance

- See [Security and compliance](../security_and_compliance.md). NFRs do not override security (encryption, auth, RBAC, audit).

---

## References

- [Service architecture](../architecture/service_architecture.md)
- [Runbooks](runbooks/README.md) (deploy, incident, DR)
- [Security and compliance](../security_and_compliance.md)
