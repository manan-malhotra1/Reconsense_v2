# Wireframe: Settlement

Layout and hierarchy for the Settlement screen: partner and LOB settlement view with totals and export. See [Screens index](screens_index.md) §11.

---

## Layout (desktop)

### 1. Page title and description

- **H1:** “Settlement”.
- **Subtitle:** Short description (e.g. “Partner and LOB settlement view. Total Payable, Total Receivable, Net Settlement.”).

### 2. Filters (card or bar)

- **Date range:** Preset (This month, Last quarter, YTD) + Custom.
- **LOB:** Dropdown — All or single LOB (from configured LOBs).
- **Currency:** Dropdown (e.g. USD, EUR, GBP).
- **Reset filters** (optional link or button).

### 3. Summary (KPI row)

- **Total Payable** — amount we pay (e.g. commission pay).
- **Total Receivable** — amount we receive (e.g. commission receive).
- **Net Settlement** — Receivable − Payable (positive = net receive; negative = net pay).

Use [Design system](../design_system.md) colors (e.g. Success for receivable/net positive, Neutral for payable, Error for negative net).

### 4. Settlement table

- **Section title:** “Settlement by Partner & LOB” (or similar).
- **Actions (above table):** [Generate Settlement] (primary), [Export].
- **Table columns:** Partner | LOB | Direction (We receive / We pay) | Volume | Commission | Net.
- **Direction:** Shown as badge (e.g. “We receive” vs “We pay”).
- **Empty state:** “No settlement data for selected filters.”

### 5. Hierarchy summary

1. Filters (LOB, date, currency) define scope.
2. Summary KPIs (Payable, Receivable, Net).
3. Detail table by partner and LOB with actions.

---

## References

- [Screens index](screens_index.md) — Route map and §11 Settlement.
- [Design system](../design_system.md).
- [Global layout](../global_layout.md).
