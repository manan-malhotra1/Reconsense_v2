# Revenue calculation — PRD

## Goal

**Automatically calculate revenue from reconciled files** (matched transactions) **after reconciliation and exception handling**. Revenue is available per line of business (LOB) and **per partner**; partner **commission rules** (fixed % or slabs) are used to build **revenue reports per partner**. Results are surfaced on the Dashboard and CFO dashboard.

## Scope

- **In scope:** Designation of which amount field(s) on **reconciled** (matched and, where applicable, exception-resolved) transactions represent **revenue** or the base for commission. Only **post-recon and post-exception** state counts: unmatched/open exceptions do not contribute until resolved. Aggregation is by LOB, by **partner**, and time period (e.g. day, month). **Partner commission** (fixed or slab rules) is applied per [Partners & commission](partners_and_commission.md) to produce [revenue reports per partner](revenue_reports.md). Results are available for the [Dashboard](dashboard.md), [CFO dashboard](cfo_dashboard.md), and export/reports. Calculation can be run on batch completion or on-demand; stored aggregates for fast dashboard load.
- **Out of scope:** Revenue recognition rules (e.g. ASC 606); manual revenue entry; revenue from non-reconciled sources in this product (future).

## Key behaviors / acceptance criteria

- Config per tenant (or per LOB): which transaction amount field(s) = revenue (or base for commission). Only **reconciled** (matched and closed; exceptions resolved) records contribute. **Post-recon and post-exception** = final closed state only.
- Revenue is computed and stored (or computed on read) **by LOB** and **by partner**, so each line of business and each partner have separate revenue/commission numbers. Partner commission rules (fixed % or slabs) are applied per [revenue reports](revenue_reports.md).
- CFO dashboard and reports show revenue totals, trends, and **revenue per partner**; filters include LOB, date range, partner. See [CFO dashboard](cfo_dashboard.md) and [Revenue reports](revenue_reports.md).
- Data sources: [Match](../data/data_models.md#match) + [Transaction](../data/data_models.md#transaction-source--target-record) with `lob_id`, `partner_id` (via batch), and designated revenue/amount field(s); [Partner](../data/data_models.md#partner) (commission config).

## References

- **Product:** [Lines of business](lines_of_business.md), [Revenue reports](revenue_reports.md), [Partners & commission](partners_and_commission.md), [CFO dashboard](cfo_dashboard.md).
- **Data model:** [Transaction](../data/data_models.md#transaction-source--target-record), [Match](../data/data_models.md#match), [LOB](../data/data_models.md#line-of-business-lob), [Partner](../data/data_models.md#partner).
