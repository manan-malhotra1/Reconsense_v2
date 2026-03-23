# Recon types — PRD

## Goal

Allow **system admin / configuration users** to define **reconciliation types** (recon types) with explicit **names**, **number of sides** (2-way or 3-way), **labels per side**, and **partner assignment**. So the product view is **seamless**: users see business-meaningful names (e.g. "Sasai Remit B2C", "Remittance hub", "Billers for wallet") and the correct data sources/sides (e.g. Collection Reports, System transactions, Payout reports) instead of generic "Source/Target". Commission can be configured per side or per partner within a recon type.

---

## Scope

- **In scope:** **Recon type** as a first-class configurable entity. Admin defines: display name, optional code, **number of sides** (2 or 3), **label for each side** (e.g. "Collection Reports", "Transaction (system)", "Payout reports"). **Partners** are assigned to a recon type and to a **side** (e.g. which side they feed: collection, payout, upstream, downstream, biller, wallet). **Commission** can be configured per side or per partner (e.g. collections commission vs payouts commission; upstream vs downstream). **Recon batches** are created under a recon type; dashboard, ingestion, and reports show the recon type name and side labels so the view is seamless. Optional: link recon type to an **LOB** so LOB filters show the right recon types.
- **Out of scope:** More than 3 sides in MVP; dynamic side count per batch.

---

## Three recon type examples (reference)

These are the primary recon types the system must support via configuration.

### 1. LOB Sasai Remit B2C (3-way)

- **Sides:** (1) **Collection Reports**, (2) **Transaction (system)** — Sasai Remit system transactions, (3) **Payout reports** from partners.
- **Commission:** Commission calculation for **collections** and for **payouts** (can be different partners and different rules). Admin configures which partners feed collection vs payout side and their commission (we pay / we receive; fixed or slabs).
- **Use:** Reconcile collections, internal system ledger, and partner payout reports in one view. Revenue/reports by LOB and by partner with correct labels.

### 2. Remittance hub (3-way)

- **Sides:** (1) **Upstream partners**, (2) **Sasai Remit hub transactions (system)**, (3) **Downstream**.
- **Commission:** Commission calculation for **upstream** and **downstream** (separate). Admin configures partners as upstream or downstream and their commission rules.
- **Use:** Reconcile upstream partner flows, hub (system) transactions, and downstream in one view. Commission per upstream vs downstream.

### 3. Billers for wallet and bill payments (2-way)

- **Sides:** (1) **Internal wallets transactions**, (2) **Biller files / reports**.
- **Commission:** As needed (e.g. per biller partner). Admin configures biller partners and wallet as internal side.
- **Use:** Reconcile internal wallet transactions with biller files/reports. Labels show "Internal wallets" and "Biller files" for a seamless view.

---

## Key behaviors / acceptance criteria

- **Admin** can create/edit **recon types** (name, code, number of sides, label per side). Side labels are free text or from a preset (e.g. "System" for the middle side in 3-way). Examples: "Sasai Remit B2C", "Remittance hub", "Billers – wallet & bill payments".
- **Admin** assigns **partners** to a recon type and to a **side** (e.g. Partner A → Sasai Remit B2C → "Payout reports"; Partner B → Remittance hub → "Upstream"). When user creates a batch or uploads a file, they choose recon type and side (or partner, which implies side); UI shows the configured labels.
- **Commission** per partner (or per side) is configured as today; recon type can have **default commission context** (e.g. "collections" vs "payouts"; "upstream" vs "downstream") so revenue reports can break down by side. See [Partners & commission](partners_and_commission.md) and [Revenue reports](revenue_reports.md).
- **Dashboard, ingestion, batches, and reports** use recon type name and side labels: e.g. filters "Recon type: Sasai Remit B2C", table columns or sections "Collection Reports", "Transaction (system)", "Payout reports". No hard-coded "Source/Target" when a recon type is selected; labels come from config.
- **Seamless view:** A configuration user can set up the three recon types above (and others) with correct names and partner assignment; operational users then see only the configured names and structure.

---

## Data model (summary)

- **ReconType:** id, tenant_id, name, code, number_of_sides (2|3), side_definitions (JSON: e.g. [{ "key": "collection", "label": "Collection Reports" }, { "key": "system", "label": "Transaction (system)" }, { "key": "payout", "label": "Payout reports" }]), optional lob_id, created_at, updated_at.
- **Partner:** add recon_type_id (optional) and side_key (optional) so a partner is associated with a recon type and a side; or **PartnerReconType** join: partner_id, recon_type_id, side_key.
- **ReconBatch:** add recon_type_id; batch inherits labels and structure from recon type.
- **File / Transaction:** type or side_key can reference recon type’s side (e.g. "collection", "system", "payout") when recon type is set.

See [Data models](../data/data_models.md).

---

## References

- [Lines of business](lines_of_business.md) (LOB can link to recon types)
- [Partners & commission](partners_and_commission.md) (commission per partner/side)
- [Revenue reports](revenue_reports.md) (commission by side: collections vs payouts, upstream vs downstream)
- [Admin configuration](admin_configuration.md) (system admin configures recon types, partners, LOBs for seamless view)
