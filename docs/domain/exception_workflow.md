# Exception workflow

Canonical definition of how reconciliation exceptions are detected, tracked, and resolved. This is the single source of truth for exception behavior; product PRDs reference this doc.

---

## What is an exception

An **exception** is a record (or set of records) that did not match under the configured [matching rules](matching_rules.md) and [tolerance logic](tolerance_logic.md). Exceptions represent items requiring investigation and either match resolution or write-off/adjustment.

---

## Exception states

| State | Description |
|-------|-------------|
| **Open** | Newly created; not yet investigated. |
| **Under investigation** | Someone is analyzing the exception (e.g. checking source systems, partner data). |
| **Resolution proposed** | A resolution (e.g. match pair, adjustment, write-off) has been proposed; awaiting checker approval. |
| **Approved** | Checker approved the resolution. Ready to be applied/closed. |
| **Rejected** | Checker rejected the proposal; goes back to investigation or proposal. |
| **Closed** | Resolution applied; exception no longer active. |

---

## State transitions

- **Open** → Under investigation (user starts investigation).
- **Under investigation** → Resolution proposed (maker proposes resolution).
- **Resolution proposed** → Approved (checker approves).
- **Resolution proposed** → Rejected (checker rejects; optional comment).
- **Approved** → Closed (system or user applies resolution and closes).
- **Rejected** → Under investigation or Open (rework).

Only valid transitions are allowed; invalid transitions return a clear error.

---

## Maker-checker

- **Maker:** Proposes resolution (e.g. link two records as match, or mark as write-off). Cannot approve their own proposal.
- **Checker:** Approves or rejects the proposal. Should be a different role/user where compliance requires segregation.
- All transitions (especially propose, approve, reject) are recorded in the [audit log](../product/audit_logs.md).

---

## Resolution types (examples)

- **Match:** Manually link source and target records (e.g. after finding the correct reference).
- **Write-off:** Accept as unreconcilable; record reason and optionally amount.
- **Adjustment:** Record an adjustment (e.g. fee, timing) and close.
- **Reclassify:** Move to a different batch or category for later handling.
- **Graph-based match:** Manually link multiple source and/or target records in a chain or network (e.g. one source ↔ many targets, or many-to-many where business logic allows). The system supports exception resolution where a single “exception” is closed by creating a connected set of matches (a graph) rather than a single pair. Useful for split payments, aggregated entries, or multi-leg transactions.

Exact set of resolution types is configurable per tenant or product; the workflow (propose → approve → close) remains.

---

## Bulk exception resolution

- **Supported:** Users can resolve multiple exceptions in one action (bulk propose, bulk approve) when the same resolution type and parameters apply (e.g. bulk write-off with same reason, or bulk approve of a list of proposed resolutions).
- **After bulk selection:**  
  - **Maker:** One action — **“Bulk propose resolution”** (or “Propose resolution (bulk)”): choose resolution type, add comment, submit. This **resolves** the selected exceptions (same type + comment for all) and **routes them for approval** (state → Resolution proposed); checker then sees them in the pending-approval queue.  
  - **Checker:** **“Bulk approve”** (or “Approve selected”) for exceptions already in Resolution proposed.
- **Policy:** Bulk approve is subject to maker-checker: only a checker can bulk-approve; proposals must have been made by makers. Optional limits (e.g. max N per bulk action) are configurable per tenant. Each exception in the bulk still transitions through the same states and is audited individually.
- **UI/API:** “Bulk select” in exception list (e.g. Select by filter, Select current page, Select all in batch), then “Propose resolution (bulk)” (maker) or “Approve selected” (checker); system applies the same resolution to each selected exception that is in an allowed state.

---

## Exception metadata

Each exception should carry at least:

- Exception ID, batch ID, tenant ID.
- Source/target record references (or keys).
- Amount(s), currency, reference fields (for display and reporting).
- Current state, created/updated timestamps.
- Assigned investigator (optional).
- Resolution details once closed (type, approver, comment).

---

## References

- [Exception Workflow PRD](../product/exception_workflow.md) — Product scope and UX.
- [Exception Resolution PRD](../product/exception_resolution.md) — Resolution actions and UI.
- [Audit logs](../product/audit_logs.md) — Logging of workflow actions.
