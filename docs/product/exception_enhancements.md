# Exception UI enhancements — PRD

## Goal

Extend the batch/exception experience with **exception type** visibility, **partner and exception-type filters**, **journey graph** (Upstream → Sasai → Downstream), **bulk actions** (with scalable selection), **send to email**, and an **AI-assisted chatbot**. Supports remittance-hub and multi-side recon types where the full flow is visible.

---

## Scope

### In scope

1. **Exception type** — Each exception has a **type** (category) e.g. Amount mismatch, Missing in target, Missing in source, Duplicate, Timing difference. Shown in exception **list summary** (column) and in **exception detail**. Configurable per tenant or derived from matching engine; used for **exception type filter** in the list.
2. **Bulk exception with same comment** — Maker can apply the **same resolution type and comment** to multiple exceptions in one action (bulk propose). Checker can **bulk approve** selected proposed exceptions. Same as existing bulk resolution; explicitly allow same comment for all selected.
3. **Send exception to email** — User can **send the exception** (summary + link or attachment) to one or more **email addresses** so recipients can respond (e.g. partner, ops). Optional: track “sent to” and “response received” for audit. UI: “Send to email” from exception detail or list action; modal: recipient(s), optional message, Send.
4. **AI-assisted chatbot** — **Chatbot** (e.g. right-bottom corner) for **AI-assisted** help: answer questions about exceptions, suggest resolution types, explain journey, or guide through workflow. Can be context-aware (e.g. “Explain this exception”, “What resolution types apply?”). Implementation may be rule-based or LLM-backed; UI is a floating panel that opens on click.
5. **Exception and partner filters** — Exception list has **filters**: **State** (existing), **Exception type** (dropdown or multi-select from configured types), **Partner** (dropdown from batch’s partners or global partner list when viewing all exceptions). Combined with search for a clear “what I need to do” view.
6. **Journey graph (Upstream → Sasai → Downstream)** — For **3-way** recon types (e.g. Remittance hub: Upstream, Sasai hub, Downstream), show the **journey as a graph** in exception detail with **three nodes and three record sections** — not only source and target. Nodes: Upstream, Sasai (hub), Downstream. **Exception detail must show all three records** (one block per side), with labels from recon type `side_definitions`. Edges represent records/legs. **Matched** legs = success styling; **unmatched / exception** legs = **warning** (e.g. amber, dashed). For 2-way recon, two nodes and two record sections are correct.
7. **Bulk batch approval** — Checker (or authorized role) can **approve multiple batches** in one action (e.g. from Batches list: select batches in “matched” or “resolution complete” state, “Bulk approve” to mark approved). Scope and policy (e.g. max N) configurable.
8. **Bulk selection (non–checkbox)** — When there are **many exceptions**, checkbox-per-row does not scale. **Selection model:**  
   - **Select by filter:** “Select all matching current filters” (e.g. all Open in this batch).  
   - **Select current page:** “Select all on this page” (e.g. 20).  
   - **Select all in batch:** “Select all exceptions in this batch” (with count).  
   - Optional: **Range selection** (e.g. Shift+click to select from last clicked to current).  
   - A **selection summary** shows “N selected”; “Clear selection” resets. Bulk actions (Bulk propose, Bulk approve) operate on the current selection. No need to tick hundreds of checkboxes.

### Out of scope (for this PRD)

- Full email threading and response parsing in-app (future).
- AI model training or custom models (use existing API or rule-based bot).

---

## Key behaviors / acceptance criteria

- **Exception type** appears in exception list (column) and in exception detail header/summary; filter by exception type works.
- **Bulk propose** and **bulk approve** support same comment for all selected; selection is via “Select by filter”, “Select current page”, or “Select all in batch” (and optional range), not only checkboxes.
- **Send to email:** User can send exception details to one or more emails; action is audited; optional “sent to” stored.
- **Chatbot** is available (e.g. bottom-right); opens a panel; can answer context-aware questions about exceptions and workflow.
- **Partner filter** and **exception type filter** are available on the exception list; combined with state and search.
- **Journey graph** is shown in exception detail for multi-side recon types; for **3-way recon, three records (one per side) are shown**, not only source and target; matched legs = success, exception legs = warning.
- **Bulk batch approval** is available from Batches list for eligible batches; action is audited.

---

## References

- [Exception resolution](exception_resolution.md), [Exception workflow (domain)](../domain/exception_workflow.md).
- [Exception resolution wireframe](../design/wireframes/exception_resolution.md).
- [Recon types](recon_types.md) (Upstream / Sasai / Downstream).
- [Data model Exception](../data/data_models.md#exception).
