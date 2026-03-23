# Data models

Core entities and relationships for ReconSense. Persistence is primarily in PostgreSQL unless noted otherwise.

---

## Tenant

- **Purpose:** Multi-tenant isolation. All tenant-scoped data carries `tenant_id`.
- **Key attributes:** `id`, `name`, `config` (e.g. feature flags, defaults), `created_at`, `updated_at`.
- **Relations:** One tenant has many users, batches, configs, audit events, lines of business, partners, recon types.
---

## Recon Type

- **Purpose:** Defines a **reconciliation type** (e.g. "Sasai Remit B2C", "Remittance hub", "Billers – wallet & bill payments") with a fixed **number of sides** (2 or 3) and **labels per side**. Enables system admin to configure names and structure so the UI is seamless (users see "Collection Reports", "Transaction (system)", "Payout reports" instead of generic Source/Target). Partners are assigned to a recon type and to a side; batches and files use recon type and side for display and commission.
- **Key attributes:** `id`, `tenant_id`, `name`, `code` (optional), `number_of_sides` (2 | 3), `side_definitions` (JSON array: e.g. `[{ "key": "collection", "label": "Collection Reports" }, { "key": "system", "label": "Transaction (system)" }, { "key": "payout", "label": "Payout reports" }]`), `lob_id` (optional; default LOB for this recon type), `created_at`, `updated_at`.
- **Relations:** Belongs to tenant; optional LOB; has many batches (batches carry `recon_type_id`); partners linked via PartnerReconType (partner + side_key).
- **See:** [Recon types PRD](../product/recon_types.md), [Admin configuration](../product/admin_configuration.md).

---

## PartnerReconType (partner assignment to recon type + side)

- **Purpose:** Links a **partner** to a **recon type** and a **side** (e.g. Partner A → Sasai Remit B2C → "payout"; Partner B → Remittance hub → "upstream"). Used for ingestion (user picks recon type and side or partner), dashboard filters, and commission (per side: collections vs payouts, upstream vs downstream).
- **Key attributes:** `id`, `tenant_id`, `partner_id`, `recon_type_id`, `side_key` (e.g. collection, system, payout, upstream, downstream, biller, wallet), `created_at`.
- **Relations:** Belongs to partner and recon type. Unique per (partner_id, recon_type_id) or (partner_id, recon_type_id, side_key) depending on whether one partner can feed multiple sides.
- **See:** [Recon types PRD](../product/recon_types.md).

---

## Line of Business (LOB)

- **Purpose:** Segment reconciliation and revenue by business line so each LOB can be viewed and reported separately (e.g. Revenue LOB A vs B). Enables CFO and leadership to see revenue and reconciliation health per LOB.
- **Key attributes:** `id`, `tenant_id`, `name`, `code` (e.g. optional short code), `config` (optional LOB-specific defaults), `created_at`, `updated_at`.
- **Relations:** Belongs to tenant; has many batches and transactions (batches/transactions carry `lob_id`). Revenue and dashboard metrics are aggregated by LOB.
- **See:** [Lines of business PRD](../product/lines_of_business.md), [Revenue calculation](../product/revenue_calculation.md), [CFO dashboard](../product/cfo_dashboard.md).

---

## Partner

- **Purpose:** External parties we receive files from (e.g. payment partners, banks). Per partner we track **commission configuration**: some partners we **pay** commission to; others we **receive** commission from. Commission rules (fixed % or slabs) are used to generate **revenue reports per partner** after reconciliation and exception handling.
- **Key attributes:** `id`, `tenant_id`, `name`, `code` (optional), `commission_direction` (we_pay | we_receive), `commission_rules` (JSON: fixed rate or slab tiers), optional `commission_context` (e.g. collections | payouts | upstream | downstream for reporting), `created_at`, `updated_at`.
- **Relations:** Belongs to tenant; has many batches and files; linked to **recon types** and **sides** via PartnerReconType so admin can assign partner to e.g. "Sasai Remit B2C → Payout reports". Commission config is applied when generating [revenue reports](../product/revenue_reports.md).
- **See:** [Partners & commission](../product/partners_and_commission.md), [Revenue reports](../product/revenue_reports.md), [Ingestion](../product/ingestion.md).

---

## User

- **Purpose:** Identity and authorization. Used for maker-checker, audit actor, and login.
- **Key attributes:** `id`, `tenant_id`, `email`, `role` (e.g. maker, checker, admin), `created_at`, `updated_at`.
- **Relations:** Belongs to tenant; many audit events; many exception actions (proposed, approved).

---

## ReconBatch

- **Purpose:** One reconciliation run (e.g. one day’s file for one partner). Tracks lifecycle and links source/target data and results. Can be scoped to a **line of business (LOB)** so revenue and metrics are viewable per LOB.
- **Key attributes:** `id`, `tenant_id`, `recon_type_id` (optional; which recon type — drives side labels and structure), `partner_id` (optional), `lob_id` (optional), `name`, `status` (e.g. created, ingested, matching, matched, failed), `config_snapshot` (rules, tolerance ref), `created_at`, `updated_at`, `completed_at`.
- **Relations:** Has many source/target records (or file references); has many matches; has many exceptions; has audit events; belongs to **Recon type** when `recon_type_id` set (UI shows recon type name and side labels); belongs to Partner and LOB when set.
- **See:** [Recon Batch PRD](../product/recon_batch.md), [Data flow](../architecture/data_flow.md), [Lines of business](../product/lines_of_business.md).

---

## File / Ingestion

- **Purpose:** Raw and normalized file metadata and storage reference. Each file is associated with a **partner** (and batch); **ingestion status** is tracked for dashboard visibility (e.g. pending, validating, stored, failed).
- **Key attributes:** `id`, `tenant_id`, `partner_id` (optional), `batch_id`, `type` (source/target or **side_key** when batch has recon type), `original_filename`, `storage_path` (object storage key), `row_count`, `status` (e.g. pending, validating, stored, failed — **ingestion status**), **`source_type`** (manual | ftp | email | web_crawl | api — how the file was ingested), `validation_errors`, `created_at`, `updated_at`.
- **Relations:** Belongs to batch; belongs to partner when `partner_id` set. When batch has recon_type_id, `type`/side_key aligns with recon type’s side_definitions. source_type used for filters and reporting. See [Ingestion PRD](../product/ingestion.md) (all five ingestion types).
- **See:** [Ingestion PRD](../product/ingestion.md), [Dashboard](../product/dashboard.md) (ingestion status).

---

## Transaction (source / target record)

- **Purpose:** One logical record from source or target system (normalized after ingestion). Can carry **line of business (LOB)** for revenue and reporting (inherited from batch or set per record).
- **Key attributes:** `id`, `batch_id`, `lob_id` (optional), `side` (source/target or **side_key** when batch has recon type — e.g. collection, system, payout), `external_reference`, `amount`, `currency`, `amount_fields` (e.g. fee, net, revenue), `date`, `raw_data` (JSON or omitted). Optional: `file_id`, `row_index`.
- **Relations:** Belongs to batch; may be part of one Match; may be part of one Exception. When batch has recon_type_id, side aligns with recon type’s side_definitions so UI shows correct labels (e.g. "Collection Reports", "Payout reports"). Used for [revenue calculation](../product/revenue_calculation.md) when reconciled.
- **Note:** May be stored in Postgres as rows or in a columnar/document store per [tech stack](../engineering/tech_stack.md); model is logical.

---

## Match

- **Purpose:** A matched pair (or group) of source and target records.
- **Key attributes:** `id`, `batch_id`, `source_record_id`, `target_record_id` (or IDs for multiple), `rule_used`, `matched_at`.
- **Relations:** Belongs to batch; references two (or more) transaction records.
- **See:** [Matching rules](../domain/matching_rules.md), [Matching Engine PRD](../product/matching_engine.md).

---

## Exception

- **Purpose:** Unmatched record(s) requiring investigation and resolution.
- **Key attributes:** `id`, `batch_id`, `tenant_id`, **`exception_type`** (e.g. amount_mismatch, missing_in_target, missing_in_source, duplicate, timing_difference — category for display and filtering), `state` (open, under_investigation, resolution_proposed, approved, rejected, closed), `source_record_id`, `target_record_id` (optional; may be one-sided), `assigned_to`, `resolution_type`, `resolution_comment`, `proposed_by`, `approved_by`, `created_at`, `updated_at`, `closed_at`. Optional: `sent_to_emails` (JSON or relation) for “send to email” audit.
- **Relations:** Belongs to batch; references one or two transaction records; has many audit events (state changes). Batch may have `recon_type_id` so journey (sides) can be derived for graph view.
- **See:** [Exception workflow](../domain/exception_workflow.md), [Exception enhancements](../product/exception_enhancements.md). Product scope and UI: Exception resolution PRD in `product/exception_resolution.md`.

---

## AuditEvent

- **Purpose:** Immutable log of actions for compliance and traceability.
- **Key attributes:** `id`, `tenant_id`, `actor_id` (user), `action` (e.g. batch_started, exception_proposed, exception_approved), `entity_type`, `entity_id`, `payload` (JSON details), `created_at`.
- **Relations:** Belongs to tenant; references user; optionally references batch, exception.
- **See:** [Audit logs PRD](../product/audit_logs.md).

---

## Config (rules, tolerance)

- **Purpose:** Stored configuration for matching rules and tolerances per tenant or batch type.
- **Key attributes:** `id`, `tenant_id`, `name`, `rule_set` (JSON), `tolerance_set` (JSON), `created_at`, `updated_at`.
- **Relations:** Referenced by batch (e.g. `config_snapshot` or `config_id`).
- **See:** [Matching rules](../domain/matching_rules.md), [Tolerance logic](../domain/tolerance_logic.md).

---

## Progressive reconciliation (extension)

For **event-driven, multi-stage reconciliation**, the model is extended with:

- **Recon cycle** — One user-visible "recon job" per (profile + business_date). Key: `id`, `tenant_id`, `recon_profile_id` (or `lob_id`, `recon_type_id`), `business_date`, `status`.
- **Recon profile** — Optional grouping: LOB + recon type + name (e.g. "Remit Hub", "WorldRemit→EcoCash").
- **Ingestion batch** — Internal: links files and transactions to a recon cycle; one per file arrival or group. Replaces "one batch per run" with "many small batches per cycle."
- **Recon run** — One record per matching execution (trigger: file_arrival | sasai_ingestion | periodic_sweep | manual). Observability and audit.
- **Transaction** — Extended with `recon_cycle_id`, `reconciliation_state` (e.g. upstream_only, upstream_matched_sasai, fully_reconciled, exception).
- **Match / Exception** — Scoped by `recon_cycle_id`; optional `stage` (upstream_sasai, sasai_downstream, end_to_end) and `recon_run_id`.

Full definitions, state machine, triggers, and UI implications: **[Progressive reconciliation — architecture & data model](../architecture/progressive_reconciliation.md)**.

---

## Schemas

Detailed table definitions, indexes, and migration strategy live in `docs/data/schemas/` when added. This document defines the logical model; implementation may use ORM models or DDL derived from it.
