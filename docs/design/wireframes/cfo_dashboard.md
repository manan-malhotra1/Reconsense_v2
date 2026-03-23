# Wireframe: CFO dashboard

Layout and hierarchy for the CFO / leadership view: revenue numbers and reconciliation health with filters. See [CFO dashboard PRD](../../product/cfo_dashboard.md).

---

## Layout (desktop)

### 1. Top bar

- **Left:** Logo; nav may be reduced (e.g. “CFO view” as current; link to “Operational dashboard” for users with both roles).
- **Right:** LOB filter, Partner filter, Date range, user menu.

### 2. Page title and filters (prominent)

- **H1:** “Revenue & reconciliation overview” or “CFO dashboard”.
- **Filters (inline, above the fold):**  
  - **Date range:** Preset (This month, Last quarter, YTD) + Custom.  
  - **LOB:** Multi-select (default: All).  
  - **Partner:** Multi-select (default: All).  
  “Apply” or live update. Clear “Reset filters”.

### 3. Revenue summary (KPI row)

- **Total revenue** (we receive) — large number, primary.
- **Total commission we pay** — amount or “Cost”.
- **Total commission we receive** — amount or “Revenue from partners”.
- Optional: **Net** (receive − pay) or trend vs previous period.

Use [Design system](../design_system.md) colors (e.g. Success for revenue, Neutral for pay).

### 4. Revenue by LOB (section)

- **Section title:** “Revenue by line of business”.
- **Content:** Table or bar chart: LOB name, Reconciled amount, Commission (receive), Commission (pay), Net. Sortable.
- **Empty state:** “No data for selected filters.” Suggest broadening date or LOB.

### 5. Revenue by partner (section)

- **Section title:** “Revenue by partner”.
- **Content:** Table: Partner name, Commission direction (We pay / We receive), Reconciled amount, Commission amount, % of total (optional). Link to partner detail or report.
- **Empty state:** Same as above.
- **Export:** “Export to CSV” or “Download report” for selected filters.

### 6. Reconciliation health (optional section)

- **Section title:** “Reconciliation health (filtered)”.
- **Content:** Match rate (%), Open exceptions count, Batches completed. Same filters as revenue. Drill-down link to operational dashboard with filters pre-applied.

---

## Hierarchy summary

1. Filters (LOB, partner, date) — primary lever for “what am I looking at?”.
2. Revenue summary (totals).
3. Revenue by LOB and by partner (detail).
4. Optional reconciliation KPIs and export.

---

## Access and empty states

- **Access:** Only users with CFO (or equivalent) role see this view. Others get 403 or no nav entry.
- **No data:** Clear message: “No revenue data for selected period. Try a different date range or LOB.” Link to “How revenue is calculated” (docs or tooltip).
- **Loading:** Skeleton or spinner for totals and tables; avoid layout shift.

---

## References

- [CFO dashboard PRD](../../product/cfo_dashboard.md)
- [Revenue reports PRD](../../product/revenue_reports.md)
- [Design system](../design_system.md)
- [Responsive and mobile](../responsive_and_mobile.md)
