# Exception resolution — PRD

## Goal

Allow users to investigate exceptions, propose resolutions (e.g. match, write-off, adjustment), and complete maker-checker approval so exceptions are closed in a governed way.

## Scope

- **In scope:** Exception list (filterable, sortable), exception detail view, “Propose resolution” (with type and comment), “Approve” / “Reject” (checker), “Close” after approval. **Graph-based resolution:** resolve one exception by linking multiple source/target records in a chain or network (e.g. one-to-many, many-to-many). **Bulk resolution:** select multiple exceptions and propose or approve in bulk per [exception workflow](../domain/exception_workflow.md) (maker-checker still applies; each exception audited). All transitions follow the [exception workflow](../domain/exception_workflow.md).
- **Out of scope:** Fully automated resolution without human propose/approve (future).

## Key behaviors / acceptance criteria

- User can see open exceptions and their state; can start investigation and move to “Resolution proposed.”
- Maker can propose a resolution type (match, write-off, adjustment, etc.) and optional comment; checker sees pending proposals and can approve or reject.
- Only valid state transitions are allowed; UI and API reflect [domain workflow](../domain/exception_workflow.md). Rejected exceptions return to investigation/open.
- **Exception detail (graph and records):** For **3-way recon types**, the journey graph and record blocks must show **three records** (one per side, e.g. Upstream, Hub, Downstream), not only source and target. For 2-way recon, two records are correct. Labels come from recon type side definitions.
- Graph-based resolution: user can attach multiple source/target records to one exception and close as a connected match set (e.g. split payments, multi-leg).
- Bulk actions: after bulk selection, **maker** has one action: **bulk-propose resolution** — choose resolution type, add comment, submit; this resolves the selected exceptions and **routes them for approval** (state → Resolution proposed). **Checker** can **bulk-approve** selected proposals. Same resolution type and comment apply to all selected; tenant policy may cap bulk size; each exception is audited individually.
- All actions are audited; see [Audit logs](../product/audit_logs.md).
- UI follows [Screen flows](../design/screen_flows.md) (Exception flow) and [UI patterns](../design/ui_patterns.md).

## References

- **Domain (canonical):** [Exception workflow](../domain/exception_workflow.md).
- **Product:** [Exception workflow PRD](./exception_workflow.md) (workflow scope); [Audit logs](./audit_logs.md); [Exception enhancements](./exception_enhancements.md) (exception type, journey graph, bulk selection, send to email, chatbot, bulk batch approval).
- **Data model:** [Exception](../data/data_models.md#exception).
