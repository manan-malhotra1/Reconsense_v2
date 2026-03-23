# CFO dashboard — PRD

## Goal

Provide a **dashboard for the CFO** (and other leadership) to see **revenue numbers** and **revenue per partner** (from post-recon, post-exception [revenue reports](revenue_reports.md)), with **filters** by line of business (LOB), date range, partner, and other dimensions. Revenue and commission (we pay vs we receive) are derived from reconciled data and partner commission rules per [revenue calculation](revenue_calculation.md) and [revenue reports](revenue_reports.md).

## Scope

- **In scope:** Dedicated dashboard view (or role-based view) for CFO persona. **Revenue metrics:** total revenue, revenue by LOB, **revenue per partner** (from [revenue reports](revenue_reports.md) — includes commission: we_pay vs we_receive). **Filters:** LOB, date range, **partner**, batch type. Optional: match rate and exception summary by LOB/partner; drill-down to underlying batches and transactions. Access controlled by role (e.g. CFO, finance admin). Data is tenant- and LOB-scoped.
- **Out of scope:** Custom report builder; external BI tool integration (future); approval workflows on the dashboard (handled in exception resolution).

## Key behaviors / acceptance criteria

- CFO (or user with CFO role) sees a dashboard showing **revenue numbers** (totals and by LOB) and **revenue report per partner** (commission/revenue per partner; we pay vs we receive). Revenue is calculated **after** reconciliation and exception handling per [revenue calculation](revenue_calculation.md) and [revenue reports](revenue_reports.md).
- **Filters:** LOB (single or multi-select), date range, **partner** (single or multi-select). Applying filters updates revenue, revenue per partner, and any reconciliation KPIs (match rate, exception count) for the selected scope.
- Dashboard shows at least: revenue by LOB (e.g. table or cards), **revenue per partner** (table or cards with partner name, commission direction, amounts); optional trend chart; optional reconciliation health for the same filter scope. Clear loading and empty states; see [Design system](../design/design_system.md).
- Permissions: only users with appropriate role can access CFO dashboard; data scoped to their tenant and allowed LOBs.

## References

- **Product:** [Revenue calculation](revenue_calculation.md), [Revenue reports](revenue_reports.md), [Partners & commission](partners_and_commission.md), [Lines of business](lines_of_business.md), [Dashboard](dashboard.md) (operational dashboard).
- **Data model:** [LOB](../data/data_models.md#line-of-business-lob), [Partner](../data/data_models.md#partner); revenue from [revenue calculation](revenue_calculation.md) and [revenue reports](revenue_reports.md).
- **Design:** [UI patterns](../design/ui_patterns.md) (Dashboards).
