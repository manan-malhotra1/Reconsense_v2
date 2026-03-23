# Audit logs — PRD

## Goal

Provide a complete, immutable audit trail of reconciliation runs and user actions so the platform meets compliance and operational visibility requirements.

## Scope

- **In scope:** Logging batch lifecycle events (start, complete, fail), exception workflow actions (propose, approve, reject, close), ingestion events, config changes, and user login/session where required. Stored in structured form (e.g. `AuditEvent`); queryable by tenant, time range, actor, entity.
- **Out of scope:** Logging every API read; optional PII redaction policy (define separately).

## Key behaviors / acceptance criteria

- Every state-changing action (batch run, exception propose/approve/reject/close, config update) produces an audit record with tenant, actor, action, entity type/id, timestamp, and relevant payload.
- Audit records are append-only; no edit or delete by application code.
- UI and/or API to search/filter audit logs by date, user, action type, entity.
- Retention and export policy (e.g. for regulators) is configurable or documented.

## References

- **Domain:** N/A (audit is cross-cutting).
- **Data model:** [AuditEvent](../data/data_models.md#auditevent).
- **Related:** [Exception workflow](../domain/exception_workflow.md) (workflow actions are audited).
