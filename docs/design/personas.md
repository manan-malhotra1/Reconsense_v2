# Personas and jobs-to-be-done

User personas and their primary jobs in ReconSense. Use for prioritization, UX copy, and feature design. Referenced by [Screen flows](screen_flows.md) and product PRDs.

---

## 1. Operations / Recon analyst

**Who:** Day-to-day user who runs reconciliation, monitors ingestion, and triages exceptions.

**Goals:**
- See ingestion status and know when partner files have landed.
- Run matching and get batches to a clean state.
- Find and triage exceptions quickly; hand off to maker/checker when needed.

**Key tasks:**
- Check dashboard for ingestion status and batch health.
- Upload or trigger ingestion; select partner and confirm file.
- Open a batch, view match rate and exception count.
- List exceptions, filter by state/partner; open exception detail.
- (If also maker) Propose resolution; (if also checker) Approve/reject.

**Pain points:** Too many clicks to see “what’s broken”; unclear why a file failed; slow list loads.

**UX implications:** Dashboard must surface ingestion status and batch status; exception list must be filterable and fast; clear error messages on failed ingestion.

---

## 2. Maker

**Who:** User who investigates exceptions and proposes resolutions (e.g. match, write-off, adjustment). Cannot approve their own proposals.

**Goals:**
- Investigate exceptions with enough context (source/target records, amounts, references).
- Propose the right resolution type and comment for checker review.
- Bulk propose when the same resolution applies to many exceptions.

**Key tasks:**
- View exception list (filter: pending my action, open, under investigation).
- Open exception detail; review source/target data.
- Propose resolution (match, write-off, adjustment, etc.) with optional comment.
- Use bulk propose for multiple exceptions with same resolution.

**Pain points:** Missing context to decide; no bulk actions; unclear what checker will see.

**UX implications:** Exception detail must show full record context; propose flow must be clear and support bulk; state (e.g. “Resolution proposed”) visible in list.

---

## 3. Checker

**Who:** User who approves or rejects exception resolutions proposed by makers. Often a different person for segregation of duties.

**Goals:**
- Review pending proposals quickly and approve or reject with confidence.
- See what was proposed and by whom; add comment on reject.

**Key tasks:**
- View exception list filtered by “Resolution proposed” (pending approval).
- Open exception; review proposal (type, comment, proposer).
- Approve or reject; optionally add comment. Bulk approve when appropriate.

**Pain points:** Too many proposals to review; unclear proposer or context; no bulk approve.

**UX implications:** Clear “pending approval” queue; exception detail shows proposal and proposer; approve/reject with one click; bulk approve with policy limits.

---

## 4. CFO / Finance leadership

**Who:** Executive or finance lead who needs revenue and reconciliation health at a glance, often for reporting and board/audit.

**Goals:**
- See revenue numbers (total and by LOB, by partner) without running recon.
- Filter by LOB, partner, date; understand commission (we pay vs we receive).
- Trust that numbers are from reconciled, post-exception data.

**Key tasks:**
- Open CFO dashboard.
- Apply filters (LOB, partner, date range).
- View revenue by LOB and revenue per partner; optional trend and reconciliation KPIs.
- Export or share report for meetings.

**Pain points:** Data not trustworthy; can’t slice by partner or LOB; slow or unclear what’s included.

**UX implications:** CFO dashboard is dedicated and role-gated; revenue and filters are prominent; “Reconciled data only” or similar trust cue.

---

## 5. Admin / Configurator

**Who:** User who sets up tenants, partners, LOBs, matching rules, tolerance, and commission. May also manage users and roles.

**Goals:**
- Configure partners and commission (we pay/we receive; fixed or slabs).
- Define matching rules and tolerance so matching runs correctly.
- Manage LOBs and optionally default config per LOB.
- Manage users and roles (maker, checker, admin).

**Key tasks:**
- Create/edit partner; set commission direction and rules (fixed % or slabs).
- Create/edit matching rule set (exact, contains, multi-field, order).
- Create/edit tolerance (absolute, percentage, per-field).
- Create/edit LOB; assign users to roles; view audit log.

**Pain points:** Config is scattered; easy to misconfigure; no preview of impact.

**UX implications:** Dedicated config flows (partner, rules, tolerance) with validation and clear labels; see [Config flows](config_flows.md).

---

## 6. Auditor / Compliance

**Who:** Internal or external auditor who needs to verify who did what and when.

**Goals:**
- Search and filter audit log by date, user, action, entity.
- Export audit data for compliance or regulatory submission.

**Key tasks:**
- Open audit log (or Audit section).
- Set filters (date range, actor, action type, entity type).
- Review events; export results (CSV/Excel) for retention or regulator.

**Pain points:** Can’t find the right events; export too limited; no clear retention info.

**UX implications:** Audit UX with search, filters, and export; see [Audit UX](audit_ux.md).

---

## Jobs-to-be-done (summary)

| Job | Primary persona(s) | Success = |
|-----|--------------------|-----------|
| “When I start my day, I want to see what’s ingested and what’s broken so I can prioritize.” | Operations | Dashboard shows ingestion status and exception count; one click to list. |
| “When I have an exception, I want to propose a resolution with full context so the checker can approve.” | Maker | Exception detail + propose flow; bulk propose. |
| “When I have pending proposals, I want to approve or reject quickly with audit trail.” | Checker | Pending queue + approve/reject + bulk; all audited. |
| “When I need revenue for leadership, I want numbers by LOB and partner I can trust.” | CFO | CFO dashboard with filters and reconciled-only revenue. |
| “When I onboard a partner, I want to set commission and rules so recon and revenue work.” | Admin | Partner + commission + rules + tolerance config flows. |
| “When I need to prove who did what, I want to search and export the audit log.” | Auditor | Audit search, filter, export. |

---

## References

- [Screen flows](screen_flows.md)
- [Config flows](config_flows.md)
- [Audit UX](audit_ux.md)
- [Exception resolution PRD](../product/exception_resolution.md)
- [CFO dashboard PRD](../product/cfo_dashboard.md)
