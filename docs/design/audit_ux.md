# Audit UX

How users search, filter, and export audit data. Supports [Audit logs PRD](../product/audit_logs.md) and the Auditor persona. See [Personas](personas.md).

---

## 1. Entry and placement

- **Entry point:** Settings or main nav: “Audit” or “Audit log”. Role-gated (e.g. Admin, Auditor, or custom “audit viewer” role).
- **Breadcrumb:** Settings → Audit log (or Audit → Audit log).

---

## 2. Search and filters

**Primary controls (above the table):**

- **Date range:** From / To (date-time or date). Required or strong default (e.g. last 30 days). Presets: Today, Last 7 days, Last 30 days, Last 90 days, Custom.
- **Actor (user):** Search by user email or select from list (tenant-scoped). Optional.
- **Action type:** Multi-select or dropdown. Values align with backend: e.g. `batch_started`, `batch_completed`, `exception_proposed`, `exception_approved`, `exception_rejected`, `exception_closed`, `config_updated`, `file_uploaded`, `login`, etc. Optional.
- **Entity type:** Filter by entity (e.g. batch, exception, config, user). Optional.
- **Entity ID:** Free-text search (e.g. batch ID, exception ID). Optional.
- **“Search” / “Apply”** button; optional “Clear” to reset.

**Behavior:** Filters are AND combined. Results ordered by `created_at` descending (newest first). Pagination (e.g. 50 per page, max 200 per page for export).

---

## 3. Results table

**Columns:**

- **Timestamp** (date-time, sortable).
- **Actor** (user email or ID).
- **Action** (human-readable label, e.g. “Exception approved”).
- **Entity type** (e.g. Exception, Batch).
- **Entity ID** (link to resource if still exists and user has access).
- **Details** (optional expand or tooltip: payload summary — e.g. “Batch X, status matched”). No sensitive data (no passwords, tokens).

**Row:** Click to expand payload (JSON or key-value) for support/audit. Sticky header on scroll.

**Empty state:** “No audit events match your filters. Try a broader date range or fewer filters.”

---

## 4. Export

- **Button:** “Export” or “Download”.
- **Scope:** Export current filtered result set (respect page size cap for export, e.g. max 10k rows with warning).
- **Format:** CSV or Excel. Columns: Timestamp, Actor, Action, Entity type, Entity ID, Payload (flattened or JSON string).
- **Behavior:** Trigger async export; “Preparing export…” then “Download ready” or inline download. Optional: “Export requested” audit event for compliance.

---

## 5. Retention and trust

- **Retention note (optional):** Near filters or footer: “Audit logs are retained for [X] years per policy.” Link to policy or [Security and compliance](../security_and_compliance.md).
- **Immutability:** No edit/delete in UI; read-only. If user lacks permission, show 403 or hide Audit entry.

---

## 6. Wireframe hierarchy (summary)

1. **Filters** (date, actor, action, entity) — required for narrowing.
2. **Results table** (timestamp, actor, action, entity, details) — sortable, paginated.
3. **Export** — prominent for compliance workflow.
4. **Retention note** — trust and policy.

---

## References

- [Audit logs PRD](../product/audit_logs.md)
- [Personas](personas.md) (Auditor)
- [Security and compliance](../security_and_compliance.md) (retention)
- [Data model: AuditEvent](../data/data_models.md#auditevent)
