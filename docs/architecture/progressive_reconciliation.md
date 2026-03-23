# Progressive reconciliation — architecture & data model

This document defines the **event-driven, multi-stage reconciliation** architecture and the internal data model that supports it. It replaces the "wait for all files → run batch once" model with **progressive reconciliation**: data arrives → partial match → incremental updates → final reconciliation.

**Design principle:** Stop thinking "batch"; think **recon cycle** + **recon run** + **transaction state**.

---

## 1. User-facing vs internal concepts

| User sees | Internal reality |
|-----------|-------------------|
| **One Recon Job** (e.g. "Remit Hub · 14 Mar") | One **recon_cycle** (LOB + profile + date) |
| Progress: "82% reconciled" | Aggregated **transaction_reconciliation_state** over the cycle |
| No "batches" | Multiple **ingestion batches** + multiple **recon_runs** (matching runs) |

Users never see "Batch B-001" or "Run #7"; they see a single **recon cycle** with progress and exceptions.

---

## 2. Core entities (new)

### 2.1 Recon profile (logical grouping)

A **recon profile** identifies *what* is being reconciled: LOB + recon type + optional partner/corridor. Used to group cycles and define which sides (upstream, sasai, downstream) participate.

- **Purpose:** "Remit Hub" (LOB + 3-way recon type); or "WorldRemit→EcoCash" (profile name for a specific corridor).
- **Key attributes:** `id`, `tenant_id`, `lob_id`, `recon_type_id`, `name` (e.g. "Remit Hub", "WorldRemit→EcoCash"), `config` (optional: sides, partners per side), `created_at`, `updated_at`.
- **Relations:** Belongs to tenant, LOB, recon type. Has many **recon_cycles** (one per business date).

*Note:* If you already have LOB + recon type as the natural key, "profile" can be derived as `(lob_id, recon_type_id)` with an optional `name`. A separate `recon_profile` table is useful if you have multiple named profiles per LOB (e.g. different corridors).

---

### 2.2 Recon cycle (the user-facing "recon job")

**Recon cycle** = one reconciliation scope for **one business date** and **one profile**.

- **Purpose:** The single unit users see in Control Tower: "Remit Hub · 14 Mar 2025". All ingestion and matching for that day/profile rolls up here.
- **Key attributes:**
  - `id`, `tenant_id`, `recon_profile_id` (or `lob_id` + `recon_type_id` if no profile table), `business_date` (date only, no time), `status`, `created_at`, `updated_at`, `settlement_at` (nullable, set at EOD/cutoff).
  - **Status:** `open` \| `in_progress` \| `reconciled` \| `settlement_ready` \| `settled` \| `closed`.
- **Relations:**
  - Has many **ingestion_batches** (one per file-arrival or logical group).
  - Has many **recon_runs** (each matching execution).
  - Has many **transactions** (via ingestion batches) and **matches** / **exceptions** (via recon runs).
- **Uniqueness:** One cycle per `(recon_profile_id, business_date)` (or per `(lob_id, recon_type_id, business_date)`).

```text
Example: Remit Hub + 14 Mar 2025
  → cycle_id = rc-001
  → business_date = 2025-03-14
  → status = in_progress
```

---

### 2.3 Ingestion batch (internal; per file or group)

An **ingestion batch** is created when one or more files are ingested into a **recon cycle**. It is the internal "batch" that holds file and transaction records; it is **not** the unit of matching.

- **Purpose:** Link files and their parsed transactions to a recon cycle; preserve audit trail of "which file created which transactions."
- **Key attributes:**
  - `id`, `tenant_id`, `recon_cycle_id`, `partner_id` (optional), `side_key` (upstream | sasai | downstream), `source_type` (manual | ftp | email | api | …), `state`, `file_count`, `transaction_count`, `created_at`, `updated_at`.
- **Relations:** Belongs to **recon_cycle**. Has many **files**, has many **transactions** (transactions carry `ingestion_batch_id` and `recon_cycle_id`).
- **State:** `created` \| `ingesting` \| `ingested` \| `failed`.

**Rule:** When a file arrives (U1, U2, … Sasai, D1, D2, …), the system creates or reuses an ingestion batch for that cycle + side (+ optional partner), then creates the file and transaction records under it. No "wait for all files"; each file creates/extends an ingestion batch.

---

### 2.4 Recon run (one matching execution)

A **recon run** represents **one execution** of the matching engine over a recon cycle (or a subset of it). Multiple runs can occur in the same cycle (e.g. after each file arrival, after Sasai update, or on a schedule).

- **Purpose:** Record when matching ran, what triggered it, and aggregate results (counts) for that run. Enables "last run at 09:15; 42 new matches."
- **Key attributes:**
  - `id`, `tenant_id`, `recon_cycle_id`, `trigger_type`, `trigger_ref` (e.g. file_id or "sweep"), `started_at`, `finished_at`, `state`, `match_count`, `exception_count`, `transactions_processed`, `config_snapshot_id` (optional), `created_at`.
  - **trigger_type:** `file_arrival` \| `sasai_ingestion` \| `periodic_sweep` \| `manual`.
  - **state:** `running` \| `completed` \| `failed`.
- **Relations:** Belongs to **recon_cycle**. Does **not** own Match/Exception rows directly; matches and exceptions are scoped by **recon_cycle_id** and updated by the run. The run is an audit/observability record.

**Rule:** Matching engine runs in the context of a **recon_cycle**. It reads all transactions for that cycle (across all ingestion batches), performs multi-stage matching (see below), writes/updates **matches** and **exceptions** with `recon_cycle_id`, and creates one **recon_run** record per execution.

---

### 2.5 Transaction (extended for progressive recon)

Transactions remain the normalized records from ingested files. They are extended to live in a **recon cycle** and to carry **reconciliation state** for the multi-stage flow.

- **Existing attributes (keep):** `id`, `batch_id` (→ becomes `ingestion_batch_id`), `lob_id`, `side` / `side_key`, `external_reference`, `amount`, `currency`, `date`, `raw_data`, `file_id`, `row_index`, etc.
- **New / changed:**
  - **`recon_cycle_id`** (required): Every transaction belongs to exactly one recon cycle (and one ingestion batch within it).
  - **`reconciliation_state`** (enum): See state machine below.
  - **`upstream_txn_id`**, **`sasai_txn_id`**, **`downstream_txn_id`** (optional): For 3-way, store the linked transaction IDs when matched (or derive from Match table).
  - **`matched_at`**, **`recon_run_id`** (optional): When this transaction entered its current state and which run did it (for debugging).

**State machine (transaction_reconciliation_state):**

| State | Meaning |
|-------|--------|
| `upstream_only` | Upstream record ingested; no Sasai match yet |
| `upstream_matched_sasai` | Upstream ↔ Sasai matched (Stage 1) |
| `sasai_only` | Sasai record only (e.g. platform txn, no upstream file yet) |
| `sasai_matched_downstream` | Sasai ↔ Downstream matched (Stage 2) |
| `fully_reconciled` | End-to-end: Upstream ↔ Sasai ↔ Downstream (Stage 3) |
| `exception` | In exception (missing in target, amount mismatch, etc.) |

Progression example: `upstream_only` → (Stage 1 match) → `upstream_matched_sasai` → (Stage 2 match) → `sasai_matched_downstream` → (Stage 3 link) → `fully_reconciled`. If any stage fails to match → `exception`.

---

### 2.6 Match (scoped by recon cycle)

Matches link two (or three) transactions. For progressive recon they are scoped by **recon_cycle_id** and optionally by **stage**.

- **Key attributes (extended):**
  - `id`, `recon_cycle_id` (replaces or supplements `batch_id` for cycle-scoped model), `ingestion_batch_id` (optional, for legacy), `source_record_id`, `target_record_id`, `hub_record_id` (for 3-way), **`stage`** (`upstream_sasai` \| `sasai_downstream` \| `end_to_end`), `rule_used`, `matched_at`, `recon_run_id`.
- **Relations:** Belongs to recon cycle; references transaction(s). One Match per pair (or triple) per stage; end-to-end may be represented as one Match linking all three or as a chain of two Matches (upstream–sasai, sasai–downstream) plus a flag on the transaction.

**Design choice:** Either (a) store one Match row per stage (upstream_sasai, sasai_downstream) and derive end-to-end from transaction state, or (b) store one Match row for the full triple and populate `stage = end_to_end`. Option (a) aligns with incremental runs; option (b) simplifies "show me all fully reconciled pairs."

---

### 2.7 Exception (scoped by recon cycle)

Exceptions remain as today, but are scoped by **recon_cycle_id** and optionally **recon_run_id**.

- **Key attributes (extended):** `id`, `recon_cycle_id`, `tenant_id`, `exception_type`, `state`, `source_record_id`, `target_record_id`, `recon_run_id` (optional), `created_at`, etc.
- **Rule:** Unmatched or mismatched transactions in a cycle produce exceptions; multiple recon runs may add or resolve exceptions (e.g. late file fixes a "missing in target" and exception is closed).

---

## 3. Multi-stage matching (behavior)

### Stage 1 — Upstream ↔ Sasai

- **Trigger:** Any upstream file arrives **or** Sasai data is ingested/updated.
- **Input:** All transactions in the cycle with `side_key IN ('upstream','sasai')`.
- **Logic:** Match by `external_reference` (normalized) + amount within tolerance. Update transaction state to `upstream_matched_sasai` or `sasai_matched_downstream` as applicable; create Match rows with `stage = upstream_sasai`. Unmatched → Exception (e.g. "Missing in Sasai", "Missing in Upstream").

### Stage 2 — Sasai ↔ Downstream

- **Trigger:** Any downstream file arrives (or Sasai update).
- **Input:** All transactions in the cycle with `side_key IN ('sasai','downstream')`.
- **Logic:** Match Sasai to downstream by reference + amount. Update state; create Match rows with `stage = sasai_downstream`. Unmatched → Exception.

### Stage 3 — End-to-end

- **Trigger:** After Stage 1 and 2 (e.g. same run or next run).
- **Input:** Transactions that have both upstream_sasai and sasai_downstream links (by reference chain).
- **Logic:** Link upstream → sasai → downstream for same reference (and amount consistency). Set transaction state to `fully_reconciled`; create or update Match with `stage = end_to_end`. Remaining unmatched in any leg → Exception.

**Idempotency:** Re-running matching (same or later run) must not duplicate matches; use deterministic rules and "already matched" checks so that re-runs only add new matches or update state.

---

## 4. Event-driven triggers (when matching runs)

| Trigger | Event | Action |
|--------|--------|--------|
| **File arrival** | File ingested (any side: U1–U5, Sasai, D1–D5) | Create/update ingestion batch; create transactions; emit `FileIngested(cycle_id, side)` → start **recon run** (Stage 1 and/or 2 and/or 3 as applicable). |
| **Sasai ingestion** | Sasai transaction data updated (API or file) | Emit `SasaiUpdated(cycle_id)` → start recon run (Stage 1 + 2). |
| **Periodic sweep** | Cron every X minutes (e.g. 15) | For all cycles with `status = open \| in_progress` and `business_date >= today - N days`, start recon run (all stages). Handles late files and eventual consistency. |
| **Settlement** | End-of-day or cutoff + threshold (e.g. 95% reconciled) | Set cycle `status = settlement_ready`; optionally `settlement_at`; do **not** run matching continuously for settlement—settlement is a separate workflow. |

**Implementation note:** Triggers can be implemented via in-process events (e.g. after `createBatchAndFileFromCsvBuffer` call `scheduleMatching(cycleId)`), or via a queue (e.g. Kafka/Redis) so that matching runs asynchronously and does not block ingestion.

---

## 5. Recon cycle lifecycle (status)

| Status | Meaning |
|--------|--------|
| `open` | Cycle created (e.g. midnight or first file of the day); no or minimal data |
| `in_progress` | Ingestion and/or matching in progress; progress % &lt; 100 |
| `reconciled` | All available data matched; may still have exceptions |
| `settlement_ready` | Cutoff reached and threshold met (e.g. 95%); ready for settlement |
| `settled` | Settlement run completed |
| `closed` | Cycle closed (no more files or changes expected) |

---

## 6. UI aggregation (Control Tower)

- **Single card per cycle:** "Remit Hub · 14 Mar 2025" with **Reconciliation progress: 82%**.
- **Breakdown (from transaction states in that cycle):**
  - Upstream matched (to Sasai): e.g. 95% (count of `upstream_matched_sasai` + `fully_reconciled` / total upstream).
  - Downstream matched: e.g. 78%.
  - End-to-end reconciled: e.g. 72% (`fully_reconciled` / total that could be E2E).
- **Exceptions:** Open exception count for the cycle; drill down to list.
- **Missing files:** Alerts (e.g. "D3 not received") without blocking matching; matching continues with available data.

---

## 7. Summary: what makes or breaks the architecture

1. **recon_cycle** — Single user-visible unit per (profile/profile_key + business_date). All ingestion and matching is tied to this.
2. **ingestion_batch** — Internal; one per file or logical group; ties files and transactions to a cycle without blocking "wait for all."
3. **recon_run** — One record per matching execution; trigger type and counts for observability; matching engine reads cycle-scoped transactions and writes matches/exceptions.
4. **Transaction.reconciliation_state** — State machine (upstream_only → … → fully_reconciled \| exception) so that partial and final states are queryable and UI can show progress.
5. **Event-driven triggers** — File arrival, Sasai update, periodic sweep; no manual "Run matching" for normal operation.
6. **Match/Exception** — Scoped by `recon_cycle_id` (and optionally `recon_run_id`); stages recorded so you know which leg matched.

This data model supports **progressive reconciliation** at your scale (5 upstream + 5 downstream per LOB), **fully automated** matching, and a **single recon job** UX per day per profile.

---

## 8. References and next steps

- **Current model:** [Data models](../data/data_models.md) (ReconBatch, File, Transaction, Match, Exception).
- **Matching rules:** [Matching rules](../domain/matching_rules.md), [Tolerance logic](../domain/tolerance_logic.md).
- **Data flow:** [Data flow](data_flow.md).

**Next steps for implementation:**

1. Add `recon_cycle`, `recon_profile` (or equivalent), `ingestion_batch`, `recon_run` tables and migrations.
2. Extend `transaction` with `recon_cycle_id`, `reconciliation_state`, and optional stage links; extend `match` and `exception` with `recon_cycle_id` and `stage` / `recon_run_id`.
3. Implement event triggers (file arrival → schedule run; periodic sweep).
4. Implement multi-stage matching in `matchingEngine` (Stage 1, 2, 3) with cycle-scoped reads/writes.
5. Expose recon cycle as the primary entity in Control Tower and hide internal batches/runs from the UI.
