# Exception workflow — PRD

## Goal

Define the product scope and UX for the exception lifecycle: from detection to investigation, proposal, approval, and closure, with clear states and maker-checker control.

## Scope

- **In scope:** Exceptions created by the matching engine; states and transitions as in [domain exception workflow](../domain/exception_workflow.md). UI to view state, assign, propose, approve/reject, and close. Notifications or list filters for “pending my action” (e.g. checker queue).
- **Out of scope:** Custom state machines per tenant (use one workflow; config for resolution types only).

## Key behaviors / acceptance criteria

- Exception states and allowed transitions match [domain/exception_workflow.md](../domain/exception_workflow.md) exactly. No product-only states that bypass domain.
- Users see current state and available actions (e.g. “Propose resolution” when under investigation; “Approve”/“Reject” when resolution proposed and user is checker).
- Maker and checker are separate roles; maker cannot approve own proposal. See [Authentication](../product/authentication.md).
- All transitions are audited; see [Audit logs](../product/audit_logs.md).

## References

- **Domain (canonical):** [Exception workflow](../domain/exception_workflow.md) — single source of truth for states and transitions.
- **Product:** [Exception resolution](../product/exception_resolution.md) (UI and actions), [Audit logs](../product/audit_logs.md).
- **Data model:** [Exception](../data/data_models.md#exception).
