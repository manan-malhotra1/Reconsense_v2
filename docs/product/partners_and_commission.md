# Partners & commission — PRD

## Goal

Manage **partners** we receive files from and their **commission configuration**. Some partners we **pay** commission to; others we **receive** commission from. Commission rules (fixed rate or slabs) are configured per partner and used to generate **revenue reports per partner** after reconciliation and exception handling.

## Scope

- **In scope:** Partner as first-class entity (name, code, optional LOB). **Assignment to recon type and side:** Admin can assign a partner to a [recon type](recon_types.md) and a **side** (e.g. Sasai Remit B2C → Payout reports; Remittance hub → Upstream) so ingestion and batches show the right partners per side; see [Admin configuration](admin_configuration.md). **Commission direction:** `we_pay` or `we_receive`. **Commission rules:** fixed or slabs. Optional **commission context** (e.g. collections, payouts, upstream, downstream) for reporting. Configuration is captured per partner. When partner files are ingested, batch/file is linked to partner and (when applicable) recon type + side; commission config is used for [revenue reports](revenue_reports.md). Commission rules apply to reconciled amounts only.
- **Out of scope:** Per-transaction overrides; multi-currency commission (use same currency as amount or define separately); commission settlement/payment execution (reporting only in this product).

## Key behaviors / acceptance criteria

- Tenant can create/edit partners and set commission direction (we_pay | we_receive) and commission rules.
- **Fixed rule:** single rate (e.g. 1%) applied to a designated amount field (e.g. transaction amount, net) on reconciled records.
- **Slab rules:** ordered tiers by amount (e.g. min_amount, max_amount, rate%). First matching slab applies. Example: 0–1000 → 1%, 1000–5000 → 0.8%, 5000+ → 0.6%.
- At **partner file ingestion**, batch and file are associated with the partner (`partner_id`). Partner’s commission config is stored and used when generating revenue reports; it is not re-read from partner at report time (snapshot or current config per product choice).
- Data model: [Partner](../data/data_models.md#partner). See [Revenue reports](revenue_reports.md) for how commission is used.

## References

- **Product:** [Ingestion](ingestion.md) (partner at ingestion), [Revenue reports](revenue_reports.md).
- **Data model:** [Partner](../data/data_models.md#partner).
