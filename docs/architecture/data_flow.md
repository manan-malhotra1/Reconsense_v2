# Data flow

How data moves through ReconSense from ingestion to matching to exceptions and reporting.

---

## End-to-end flow

1. **Ingestion** — Files arrive (upload, FTP, email, etc.). System validates, normalizes, and stores raw + normalized data. Batch is associated with the run; “ingestion complete” triggers next step.
2. **Matching** — For the batch, source and target records are loaded. [Matching rules](../domain/matching_rules.md) and [tolerance logic](../domain/tolerance_logic.md) are applied. Results: matched pairs and unmatched records (exceptions).
3. **Exception handling** — Exceptions follow the [exception workflow](../domain/exception_workflow.md). Users investigate, propose resolution, checker approves; state transitions and audit events are recorded.
4. **Reporting & audit** — Dashboards and reports read match rates, exception counts, batch status. Audit service provides traceability for runs and user actions.

---

## Flow diagram (text)

```
[Sources: Upload / FTP / Email / …]
         ↓
   Ingestion service
   (validate, normalize, store)
         ↓
   ReconBatch (state: ingested)
         ↓
   Matching engine
   (rules + tolerance → matches + exceptions)
         ↓
   ReconBatch (state: matched)
   Exceptions created
         ↓
   Exception service
   (workflow: investigate → propose → approve → close)
         ↓
   Audit + Reporting
   (dashboard, audit logs, compliance)
```

---

## Data direction

- **Write path:** User/system action → API or worker → service → PostgreSQL (and optionally events to Kafka). Files → object storage; metadata in Postgres.
- **Read path:** Dashboard/reports → API → service → PostgreSQL (and cache if used). No business logic in read path beyond authorization and aggregation.
- **Cross-service:** Prefer same-process service calls for core flow. Use events (Kafka) for “batch completed”, “exception resolved” if other consumers (e.g. alerts, analytics) need them.

---

## Idempotency and retries

- Ingestion: Idempotent by file/batch key where possible to avoid duplicate loads.
- Matching: Deterministic per batch + config; re-run overwrites or replaces match/exception results for that batch.
- Exception resolution: State transitions are explicit; duplicate “approve” or “close” should be safe (e.g. idempotent by exception + action + version).

See [Recon Batch PRD](../product/recon_batch.md) for batch lifecycle and retry behavior.

---

## Progressive reconciliation (target architecture)

For **event-driven, multi-stage reconciliation** (no "wait for all files", single recon job per day per profile), see **[Progressive reconciliation](progressive_reconciliation.md)**. That document defines:

- **Recon cycle** (user-facing "recon job" per LOB/profile + date) instead of one-off batches
- **Ingestion batch** and **recon run** as internal concepts; multiple matching runs per cycle
- **Transaction state machine** (upstream_only → … → fully_reconciled | exception)
- **Triggers:** file arrival, Sasai ingestion, periodic sweep — matching runs automatically
- **Data model:** recon_cycle, recon_run, ingestion_batch, transaction.reconciliation_state

The flow above describes the current batch-based model; the progressive model is the recommended direction for fully automated, scalable recon (e.g. 5 upstream + 5 downstream per LOB).
