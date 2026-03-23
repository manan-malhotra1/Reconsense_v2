# Lines of business (LOB) — PRD

## Goal

Support reconciliation and reporting **by line of business** so that revenue and reconciliation health can be viewed separately per LOB (e.g. Product A vs Product B, Region X vs Region Y). Enables CFO and leadership to see numbers and filters by LOB. **System admin configures LOBs** via a dedicated UI; **LOB selection is available at ingestion** (and batch creation, filters) so users assign work to the correct LOB.

## Scope

- **In scope:** LOB as a first-class entity per tenant. **LOB configuration UI:** Admin can create and edit LOBs in Settings → Lines of business (list, Add LOB, Edit LOB; form: Name required, Code optional). Batches and transactions can be assigned to an LOB (`lob_id`). **At ingestion** (manual upload and, where applicable, other types): user selects **LOB** from a dropdown populated from configured LOBs. [Recon types](recon_types.md) can optionally be linked to an LOB. All reconciliation runs, matches, exceptions, and **revenue aggregation** can be filtered and reported by LOB. UI: **LOB selector on ingestion**, dashboard, batch creation, and reports; config can be LOB-specific (e.g. default rules per LOB).
- **Out of scope:** Hierarchical LOB (parent/child) in MVP; LOB-level access control (future).

## LOB configuration UI

- **Entry:** Admin goes to **Settings → Lines of business** (or Config → LOBs). **List view:** Table of LOBs with columns Name, Code, Actions (Edit). “Add LOB” button.
- **Create / Edit:** Form with **Name** (required), **Code** (optional). Save; validate (e.g. name non-empty, code unique if present). On success: return to list or show “LOB saved.” Inline validation for errors.
- **Usage:** Configured LOBs appear in the **LOB dropdown at ingestion** (manual upload), in batch creation, and in dashboard/report filters. Users cannot create ad-hoc LOBs during ingestion; they must choose from admin-configured LOBs (or “No LOB” / tenant-level if allowed).
- See [Config flows](../design/config_flows.md) §5 (LOB) and [Admin configuration](admin_configuration.md).

## Key behaviors / acceptance criteria

- **Admin** can define multiple lines of business (name, optional code) via the **LOB configuration UI**. Each batch is associated with one LOB or “tenant-level” (no LOB). **At ingestion**, user selects LOB from the dropdown (populated from configured LOBs).
- Transaction records carry LOB (from batch or override) so that matched/reconciled amounts can be aggregated by LOB for [revenue calculation](revenue_calculation.md) and [CFO dashboard](cfo_dashboard.md).
- Dashboard and reports support filter by LOB; revenue and match rates are available per LOB.
- Data model: [Line of Business (LOB)](../data/data_models.md#line-of-business-lob), [ReconBatch](../data/data_models.md#reconbatch), [Transaction](../data/data_models.md#transaction-source--target-record).

## References

- **Product:** [Ingestion](ingestion.md) (LOB selection at ingestion), [Revenue calculation](./revenue_calculation.md), [CFO dashboard](./cfo_dashboard.md), [Admin configuration](admin_configuration.md).
- **Design:** [Config flows](../design/config_flows.md) §5 (LOB configuration flow).
- **Data model:** [LOB](../data/data_models.md#line-of-business-lob).
