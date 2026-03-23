# Wireframe: Exception list and resolution

Layout and hierarchy for viewing and resolving exceptions. See [Exception resolution PRD](../../product/exception_resolution.md) and [Exception workflow](../../domain/exception_workflow.md).

---

## 1. Exception list (default view)

### Top bar

- **Context:** Breadcrumb: Dashboard → Batch “[Batch name]” → Exceptions.
- **H1:** “Exceptions” with count badge (e.g. “Exceptions (24)”).

### Filters (row)

- **State:** Multi-select or tabs: All | Open | Under investigation | Resolution proposed | Approved | Rejected | Closed. Default: Open + Under investigation + Resolution proposed (actionable).
- **Exception type:** Dropdown or multi-select (e.g. Amount mismatch, Missing in target, Missing in source, Duplicate, Timing difference). See [Exception enhancements](../../product/exception_enhancements.md).
- **Partner:** Dropdown (partners in batch or all partners when viewing all exceptions).
- **Search:** By reference ID or amount (optional).
- **Assigned to:** Filter by user (optional).
- **Bulk actions (when selection active):**  
  - **Maker:** “Bulk propose resolution” — resolve selected exceptions (choose resolution type + add comment) and **route for approval** in one action; selected items move to “Resolution proposed” for the checker. Same resolution type and comment apply to all selected.  
  - **Checker:** “Bulk approve” — approve all selected proposed resolutions.  
  Disabled if no selection or if selection includes exceptions in invalid state (e.g. only exceptions in Open / Under investigation / Rejected can be bulk-proposed; only “Resolution proposed” can be bulk-approved).

### Bulk selection (non–checkbox)

- **Selection model** (for many exceptions): **“Select by filter”** — select all matching current filters; **“Select current page”** — select all on this page; **“Select all in batch”** — select all in batch (with count). Optional: Shift+click range. See [Exception enhancements](../../product/exception_enhancements.md).
- **Selection summary:** “N selected” with “Clear selection”. Bulk actions operate on selection.

### Table

- **Collapsible list option:** The exception table can live in a collapsible section. When **collapsed**: show only a **summary** — e.g. “24 exceptions (12 open, 5 pending approval)” with expand control. When **expanded**: full table.
- **Columns:** Exception ID (link), **Type** (exception type/category), State, Source ref, Target ref, Amount, Partner (if multi-partner), Assigned to, Created, Actions (View, “Send to email”, or quick “Propose” / “Approve” when applicable).
- **Sortable:** State, Type, Created, Amount. Default sort: Created desc.
- **Pagination:** 20 per page.
- **Row state:** Visual cue for “Resolution proposed” (e.g. accent) so checker sees pending approval.
- **Empty state:** “No exceptions match filters.” Or “No exceptions in this batch.” CTA: “View batch summary”.

---

## 2. Exception detail (side panel or full page)

**Opened from:** Row click or “View” action.

### Layout

- **Header:** Exception ID, **Type** (exception type badge), State (badge), Batch name (link). Actions: “Propose resolution” (maker), “Approve” / “Reject” (checker), “Close” (when approved), **“Send to email”**. Buttons enabled only for valid transitions per [Exception workflow](../../domain/exception_workflow.md).

### Sections (stacked)

1. **Journey graph (for multi-side recon):** For recon types with sides (e.g. Remittance hub: Upstream → Sasai → Downstream), show **journey as graph** with **three nodes** (e.g. Upstream, Sasai/hub, Downstream) and edges between them. **Three records/sides must be shown** for 3-way recon — not only “source” and “target”. Edges = legs; **matched** legs = success styling; **unmatched / exception** leg = **warning** (e.g. amber, dashed). Full view of where exception sits. See [Exception enhancements](../../product/exception_enhancements.md).
2. **Record blocks (one per side):** Show **one record section per side** of the recon type. For **3-way recon** show **three records** (e.g. “Upstream record”, “Hub / Platform record”, “Downstream record”) using labels from recon type `side_definitions`. For 2-way recon, two sections (e.g. “Source record”, “Target record”) are correct. Each block: key-value or table — Reference, Amount(s), Currency, Date, other fields. Copy ref button if useful. Side-by-side on desktop where space allows; stacked on mobile.
3. **Assignment (optional):** Assigned to [user]; “Assign to me”.
4. **Proposal (if state = Resolution proposed):** Proposed by [user], date. Resolution type, comment. “Approve” / “Reject” (checker); reject may show comment field.
5. **History (optional):** Timeline of state changes (created → under investigation → proposed → approved → closed) with actor and date.
6. **Graph-based (if applicable):** If this exception supports multi-record link, show “Linked records” or graph snippet; “Add record to match set”.

### Actions (footer or sticky)

- **Maker:** “Start investigation” → “Propose resolution” (opens form: resolution type, comment; optional bulk if multiple selected).
- **Checker:** “Approve” / “Reject” (with optional comment). Confirm modal: “Approve resolution?” / “Reject and return to maker?”.
- **Close:** After approval, “Close exception” (confirm).

---

## 3. Propose resolution (modal or inline form)

- **Resolution type:** Select — Match, Write-off, Adjustment, Reclassify, Graph-based match (if supported).
- **Comment:** Text area (optional but recommended). Used when **routing for approval** so the checker sees the reason.
- **For match:** Optional “Link to record” (pick source/target) for graph-based.
- **Submit:** “Propose”; success toast and state → **Resolution proposed** (i.e. routed for checker approval). **Bulk:** Same form; “Apply to N selected” — one resolution type + one comment for all; all selected are routed for approval.

---

## 4. Approve / Reject (modal)

- **Approve:** “Approve resolution?” Summary of proposal. “Approve” (primary) / “Cancel”.
- **Reject:** “Reject resolution?” Optional comment (required in some policies). “Reject” (danger) / “Cancel”.
- Success: state updated; list refreshes.

---

## Hierarchy summary

1. List with clear state and filters so user finds “what I need to do”.
2. Detail with **full record context per side** (three records for 3-way recon, two for 2-way) and proposal info.
3. Actions (propose, approve, reject) one click from detail; confirm for destructive or critical.

---

## 5. Send to email (modal)

- **Trigger:** “Send to email” from exception detail or list row action.
- **Fields:** Recipient(s) (email), optional message. “Send” sends exception summary (and link or attachment); action audited. See [Exception enhancements](../../product/exception_enhancements.md).

## 6. AI-assisted chatbot

- **Placement:** Floating control **bottom-right** of the app (e.g. chat icon). Opens a **panel** for AI-assisted help: questions about exceptions, resolution types, journey, workflow.
- **Context:** Can be context-aware (e.g. “Explain this exception”, “What resolution types apply?”). See [Exception enhancements](../../product/exception_enhancements.md).

## References

- [Exception resolution PRD](../../product/exception_resolution.md)
- [Exception enhancements PRD](../../product/exception_enhancements.md)
- [Exception workflow (domain)](../../domain/exception_workflow.md)
- [Personas](../personas.md) (Maker, Checker)
- [Error and empty states](../error_and_empty_states.md)
