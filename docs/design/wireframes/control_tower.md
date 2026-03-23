# Wireframe: Control Tower

Operational entry point for Finance Ops daily workflow. See [Screens index](screens_index.md) and [Global layout](../../global_layout.md).

---

## Layout

### Header
- **Title:** Control Tower
- **CTAs:** [View Recon Jobs], [View Exceptions]

### Filters
- LOB [All ▼]
- Date [Today ▼]
- Currency [All ▼]

### Summary cards (KPI)
- Total Transactions
- Matched Transactions
- Exceptions Count
- Total Volume
- Revenue at Risk

(Use `.card-kpi` with optional left accent border; circular progress or number.)

### LOB breakdown
- **Table:** LOB | Transactions | Exceptions | Volume | Status

### Partner flow panel
- **Flow view:** Upstream → Platform → Downstream
- **Data:** Partner | Txn Count | Failure % | Status

### Alerts panel
- **List:** Alert Type | Message | Severity | Timestamp
- **Action:** [View Details]

### Exception summary
- Missing Upstream
- Missing Downstream
- Amount Mismatch
- Duplicate

### CTAs
- [View Recon Jobs] (primary)
- [View Exceptions] (secondary)

---

## References
- [Dashboard PRD](../../product/dashboard.md)
- [Screens index](screens_index.md)
