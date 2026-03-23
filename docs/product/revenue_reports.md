# Revenue reports — PRD

## Goal

Generate **revenue reports** **after** reconciliation and exception handling. Use partner **commission configuration** (fixed % or slabs) to compute commission/revenue per partner. Reports are **per partner** and displayed on the **Dashboard** and **CFO dashboard**.

## Scope

- **In scope:** Revenue reports are generated from the **post-recon, post-exception** state: only transactions that are **reconciled** (matched and, if they were exceptions, resolved and closed) contribute. Commission rules per [Partners & commission](partners_and_commission.md) (fixed rate or slabs) are applied to reconciled amounts to compute commission/revenue per partner. **Output:** revenue report per partner (and optionally by LOB, period). Reports are available in the **Dashboard** (operational view) and **CFO dashboard** (leadership view). Filters: partner, LOB, date range. Report can show: we_pay commission (outflow) vs we_receive commission (revenue inflow) per partner.
- **Out of scope:** Report scheduling/delivery (future); export format details (CSV/PDF) defined elsewhere; commission settlement/payment (reporting only).

## Key behaviors / acceptance criteria

- **When:** Reports are run after reconciliation and exception handling (on batch completion or on-demand). Only **reconciled** data (matched + exceptions closed) is included; open exceptions do not contribute.
- **Commission:** For each partner, apply that partner’s commission rules (fixed or slabs) to the designated amount field on reconciled transactions for that partner’s batches. Result is commission amount; direction (we_pay vs we_receive) determines whether it appears as cost or revenue in the report.
- **Per-partner view:** Revenue report shows at least: partner name, commission direction, reconciled amount (base), commission (amount), period. Optional: by LOB, by batch, by **recon type** and **side** (e.g. collections vs payouts for Sasai Remit B2C; upstream vs downstream for Remittance hub) when [recon types](recon_types.md) and partner-side assignment are configured.
- **Dashboard:** Operational dashboard shows **ingestion status** (per file and per batch: pending, validating, stored, failed) and **revenue report per partner** (or link to report). See [Dashboard](dashboard.md).
- **CFO dashboard:** Revenue numbers and **revenue per partner** (from these reports); filters include partner, LOB, date. See [CFO dashboard](cfo_dashboard.md).
- Data sources: [Match](../data/data_models.md#match), [Transaction](../data/data_models.md#transaction-source--target-record), [Partner](../data/data_models.md#partner) (commission config), [ReconBatch](../data/data_models.md#reconbatch) (partner_id, status).

## References

- **Product:** [Partners & commission](partners_and_commission.md), [Recon types](recon_types.md) (commission by side: collections/payouts, upstream/downstream), [Revenue calculation](revenue_calculation.md), [Dashboard](dashboard.md), [CFO dashboard](cfo_dashboard.md).
- **Data model:** [Partner](../data/data_models.md#partner), [ReconType](../data/data_models.md#recon-type), [File / Ingestion](../data/data_models.md#file--ingestion) (ingestion status).
