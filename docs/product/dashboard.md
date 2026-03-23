# Dashboard — PRD

## Goal

Give users a single place to see **ingestion status**, reconciliation health (match rates, exception counts, batch status), **revenue report per partner**, and quick navigation to batches and exceptions.

## Scope

- **In scope:** **Ingestion status:** visibility into file/batch ingestion status (e.g. per file: pending, validating, stored, failed; per batch: ingestion in progress, ingested, failed with errors). List or widget of recent ingestions with status so users can see if partner files have been received and processed. **KPI cards:** match rate, open exceptions, batches in progress. List or summary of recent batches with status; drill-down to batch detail and exception list. **Revenue report per partner:** revenue/commission numbers per partner (from [revenue reports](revenue_reports.md), generated post-recon and post-exception); optional link or embedded summary. Filters by date, tenant (if applicable), **partner**, batch type, and **line of business (LOB)** when LOB is in use. Operational view for day-to-day reconciliation.
- **Out of scope:** Custom report builder; scheduled report delivery (future). For **revenue-focused, CFO-facing view** with revenue numbers and LOB/partner filters, see [CFO dashboard](cfo_dashboard.md).

## Key behaviors / acceptance criteria

- **Ingestion status is visible:** Dashboard shows ingestion status for partner files — at least per-file status (pending, validating, stored, failed) and per-batch ingestion state. Users can see whether recent ingestions succeeded or failed and why (e.g. validation_errors).
- Dashboard shows at least: match rate (%), open exception count, batch status breakdown (e.g. completed, in progress, failed).
- **Revenue report per partner** is available (summary or link): revenue/commission per partner from [revenue reports](revenue_reports.md), so users can see numbers by partner on the same dashboard.
- User can open a recon batch from the dashboard and reach [exception list and resolution](exception_resolution.md) and reports.
- Data is scoped to the user’s tenant and permissions.
- Loading and empty states are clear; see [Design system](../design/design_system.md) and [UI patterns](../design/ui_patterns.md).

## References

- **Architecture:** [Data flow](../architecture/data_flow.md) (reporting reads from matches/exceptions/batches).
- **Data model:** [ReconBatch](../data/data_models.md#reconbatch), [Exception](../data/data_models.md#exception), [Match](../data/data_models.md#match), [File / Ingestion](../data/data_models.md#file--ingestion) (ingestion status), [Partner](../data/data_models.md#partner).
- **Design:** [Screen flows](../design/screen_flows.md), [UI patterns](../design/ui_patterns.md).
- **Related:** [Ingestion](ingestion.md) (ingestion status), [Revenue reports](revenue_reports.md), [CFO dashboard](cfo_dashboard.md); [Lines of business](lines_of_business.md).
