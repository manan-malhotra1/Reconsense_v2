# Recon batch — PRD

## Goal

Manage the lifecycle of a single reconciliation run: create batch, associate ingestion, run matching, handle exceptions, and track state and retries so operations and reporting have a clear unit of work.

## Scope

- **In scope:** Batch creation (manual or triggered by ingestion), states (e.g. created, ingested, matching, matched, failed), transition triggers (e.g. ingestion complete → run matching). Retry: re-run matching on same batch; idempotent where possible. List batches, filter by status/date; drill into batch detail (matches, exceptions, files).
- **Out of scope:** Automatic scheduling (future); cross-batch aggregation (reporting only).

## Key behaviors / acceptance criteria

- Batch has a clear state machine; state transitions align with [Data flow](../architecture/data_flow.md). Failed state stores error reason; user can fix and retry (e.g. re-run matching).
- Ingestion completion (or file association) marks batch ready for matching; “Run matching” triggers matching engine; result updates batch state and creates/updates matches and exceptions.
- List/detail views are tenant-scoped; see [Multitenancy](./multitenancy.md). Data model: [ReconBatch](../data/data_models.md#reconbatch).

## References

- **Architecture:** [Data flow](../architecture/data_flow.md), [Service architecture](../architecture/service_architecture.md).
- **Data model:** [ReconBatch](../data/data_models.md#reconbatch), [File / Ingestion](../data/data_models.md#file--ingestion).
- **Product:** [Ingestion](./ingestion.md), [Matching engine](./matching_engine.md), [Exception workflow](../domain/exception_workflow.md).
