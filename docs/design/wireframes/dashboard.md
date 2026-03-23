# Wireframe: Dashboard (operational)

Layout and hierarchy for the main operational dashboard. See [Dashboard PRD](../../product/dashboard.md).

---

## Layout (desktop, 12-column grid)

### 1. Top bar (full width)

- **Left:** Logo / product name; primary nav: Dashboard (current), Batches, Exceptions, Reports, Settings (if admin).
- **Right:** Partner/LOB filter (optional global filter), user menu (profile, logout).

### 2. Page title and filters (row)

- **H1:** “Dashboard” or “Reconciliation overview”.
- **Filters (inline):** Date range (preset: Today, Last 7 days, Last 30 days, Custom). Optional: Partner (multi-select), LOB (multi-select). “Apply” or auto-apply.

### 3. Ingestion status (above the fold)

- **Section:** **Collapsible.** When **collapsed**: show only a **summary** — e.g. “Ingestion status: 5 recent (1 failed) — Last: partner_a.csv, 10:24 AM, Stored” with expand control. When **expanded**: full table or card list of recent ingestions (last 24–48 hours). Columns: File name, Partner, Batch, Status (Pending | Validating | Stored | Failed), Time, Actions (View details). Failed rows show error summary or link to details.
- **Empty state:** “No recent ingestions.” CTA: “Upload file” or “Go to Batches”.
- **Purpose:** User immediately sees if partner files landed and if any failed; collapse keeps UI uncluttered when not needed.

### 4. KPI cards (row of 4)

- **Match rate (%)** — large number; optional sparkline or “vs last period”.
- **Open exceptions** — count; link to exception list (filter: open).
- **Batches in progress** — count (e.g. status in [ingested, matching]); link to batch list.
- **Batches completed (e.g. last 7 days)** — count or “X completed”.

Cards use [Design system](../design_system.md) colors (e.g. Success for good match rate, Warning for high exceptions).

### 5. Revenue per partner (summary)

- **Section:** **Collapsible.** When **collapsed**: summary only — e.g. “Revenue by partner: 3 partners, $209k total this period” with expand control. When **expanded**: compact table or cards (Partner name, Commission direction, Reconciled amount, Commission amount, Period). “View full report” link to revenue report or CFO dashboard.
- **Empty state:** “No revenue data for selected period.” Ensure filters are set.

### 6. Recent batches (table)

- **Section:** **Collapsible.** When **collapsed**: summary only — e.g. “Recent batches: 8 total, 3 in progress” with expand control. When **expanded**: full table (Batch name, Partner, LOB, Status, Match rate, Exceptions, Created, Actions (Open)); pagination (10–20 rows) or “Load more”.
- **Empty state:** “No batches yet.” CTA: “Create batch” or “Upload file”.

---

## Hierarchy summary

1. Ingestion status (visibility of “did files land?”).
2. KPIs (match rate, exceptions, batches).
3. Revenue by partner (quick view).
4. Recent batches (drill-down).

---

## Responsive (tablet / mobile)

- **Tablet:** Same sections; filters may collapse to drawer; table horizontal scroll or card stack per batch.
- **Mobile:** Single column; KPI cards stack (2×2 or 1×4); ingestion status as list cards; “Recent batches” as list cards with primary CTA “Open”. Revenue table simplified or “View report” only.
- See [Responsive and mobile](../responsive_and_mobile.md).

---

## References

- [Dashboard PRD](../../product/dashboard.md)
- [Design system](../design_system.md)
- [UI patterns](../ui_patterns.md)
- [Screen flows](../screen_flows.md)
