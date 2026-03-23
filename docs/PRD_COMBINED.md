# ReconSense — Product Requirements Documents (combined)

This file consolidates all PRD documents from `docs/product/` into a single reference. Original files remain in `docs/product/` for editing; this combined view is for reading and search.

---

## Table of contents

1. [Admin configuration](#1-admin-configuration--prd)
2. [Authentication](#2-authentication--prd)
3. [Audit logs](#3-audit-logs--prd)
4. [CFO dashboard](#4-cfo-dashboard--prd)
5. [Dashboard](#5-dashboard--prd)
6. [Exception enhancements](#6-exception-ui-enhancements--prd)
7. [Exception resolution](#7-exception-resolution--prd)
8. [Exception workflow](#8-exception-workflow--prd)
9. [Ingestion](#9-ingestion--prd)
10. [Lines of business (LOB)](#10-lines-of-business-lob--prd)
11. [Matching engine](#11-matching-engine--prd)
12. [Matching rules](#12-matching-rules--prd)
13. [Multitenancy](#13-multitenancy--prd)
14. [Partners & commission](#14-partners--commission--prd)
15. [Recon batch](#15-recon-batch--prd)
16. [Recon types](#16-recon-types--prd)
17. [Revenue calculation](#17-revenue-calculation--prd)
18. [Revenue reports](#18-revenue-reports--prd)
19. [Tolerance matching](#19-tolerance-matching--prd)
20. [User management](#20-user-management--prd)

---

## 1. Admin configuration — PRD

**Source:** `docs/product/admin_configuration.md`

### Goal

Enable **system admin / configuration users** to configure **recon types**, **partners**, **LOBs**, **matching rules**, and **tolerance** so that the operational view is **seamless**: correct names (e.g. "Sasai Remit B2C", "Remittance hub", "Billers – wallet & bill payments"), correct data sources/sides (Collection Reports, System, Payout reports; Upstream, Hub, Downstream; Internal wallets, Biller files), and correct partner assignment. No hard-coded labels; everything is configurable.

### Scope

- **In scope:** A single **Settings / Configuration** area (role-gated: Admin) where the configuration user can:
  1. **Recon types** — Create and edit recon types (name, code, 2-way or 3-way, labels per side). Assign partners to recon type and side. See Recon types.
  2. **Partners** — Create and edit partners (name, code, commission direction and rules). Optionally associate partner with recon type(s) and side(s). See Partners & commission.
  3. **Lines of business (LOB)** — **UI to configure LOBs:** Settings → Lines of business. List LOBs; Add LOB / Edit LOB (Name required, Code optional). Configured LOBs populate the **LOB selection at ingestion** (manual upload), batch creation, and dashboard/report filters. Optionally link default recon types to LOB. See Lines of business.
  4. **Matching rules** — Create and edit rule sets (per recon type or shared). See Matching rules.
  5. **Tolerance** — Configure tolerance per recon type or global. See Tolerance matching.
  6. **Users** — List users; Add user; Edit user (email, display name, **role** — Admin, Maker, Checker, Viewer, CFO — tenant, **LOB access**). Deactivate user. Covers all personas via role assignment. See User management and Login / user wireframes.
- **Out of scope:** End-user self-service tenant provisioning; approval workflow for config changes (audit only).

### Seamless view

- Once recon types are configured (e.g. "Sasai Remit B2C" with sides "Collection Reports", "Transaction (system)", "Payout reports"), **dashboard, ingestion, batches, and reports** display these names and sides. Users selecting a recon type see the configured labels, not generic "Source/Target".
- Partners appear in dropdowns and filters by recon type and side (e.g. "Payout partners" for Sasai Remit B2C). Commission reports can break down by side (collections vs payouts; upstream vs downstream) when so configured.
- **Configuration user** can set up the three reference recon types (Sasai Remit B2C, Remittance hub, Billers for wallet and bill payments) and any others; **operational users** see only the configured structure.

### Key behaviors / acceptance criteria

- Only users with **Admin** (or equivalent configuration) role can access Settings / Configuration. See Security and compliance (RBAC).
- All config changes are **audited** (who changed what, when). See Audit logs.
- Config is **tenant-scoped**; no cross-tenant visibility.
- UI: Single entry point (e.g. Settings in nav) with sub-sections or cards: **Recon types** | Partners | LOBs | Matching rules | Tolerance | Users | Audit. See Config flows.

### References

- Recon types, Partners & commission, Lines of business, Matching rules, Tolerance matching, User management, Config flows, Security and compliance (RBAC).

---

## 2. Authentication — PRD

**Source:** `docs/product/authentication.md`

### Goal

Secure access to ReconSense so only authorized users can perform actions, with tenant isolation and role-based permissions (e.g. Admin, Maker, Checker, Viewer, CFO). **Login** supports multiple login types (email/password, SSO, MFA); **user management** allows Admin to manage users and roles for all personas.

### Scope

- **In scope:** **Login** (email/password and SSO; MFA when required), session management, logout. **User management:** Admin can list, add, and edit users and assign role, tenant, and LOB access — see User management. **User profile:** Any user can view profile and change password or manage MFA where applicable. Role assignment per user per tenant. API and UI enforce auth and tenant context on every request. **Screens:** Login wireframe (entry), User management (list, add, edit), User profile wireframe — cover all personas and login types.
- **Out of scope:** Detailed IAM design (e.g. fine-grained resource permissions); self-service registration (unless defined elsewhere).

### Key behaviors / acceptance criteria

- Unauthenticated users are redirected to **login screen** (email/password or SSO; MFA step when required). See Login wireframe.
- Authenticated requests carry user identity and tenant; backend resolves tenant and scopes all data access by tenant.
- Roles (Admin, Maker, Checker, Viewer, CFO) are enforced for maker-checker and config; see Exception workflow and Security and compliance.
- **Admin** manages users in Settings → Users (list, add, edit, role, LOB access). All personas map to roles; see User management.
- Sensitive data (passwords, tokens) are not logged; see Coding guidelines.

### References

- **Product:** User management (personas, roles, login types, user screens).
- **Design:** Login wireframe, User management wireframe, User profile wireframe.
- **Domain:** Exception workflow (maker-checker roles).
- **Data model:** User, Tenant.

---

## 3. Audit logs — PRD

**Source:** `docs/product/audit_logs.md`

### Goal

Provide a complete, immutable audit trail of reconciliation runs and user actions so the platform meets compliance and operational visibility requirements.

### Scope

- **In scope:** Logging batch lifecycle events (start, complete, fail), exception workflow actions (propose, approve, reject, close), ingestion events, config changes, and user login/session where required. Stored in structured form (e.g. `AuditEvent`); queryable by tenant, time range, actor, entity.
- **Out of scope:** Logging every API read; optional PII redaction policy (define separately).

### Key behaviors / acceptance criteria

- Every state-changing action (batch run, exception propose/approve/reject/close, config update) produces an audit record with tenant, actor, action, entity type/id, timestamp, and relevant payload.
- Audit records are append-only; no edit or delete by application code.
- UI and/or API to search/filter audit logs by date, user, action type, entity.
- Retention and export policy (e.g. for regulators) is configurable or documented.

### References

- **Domain:** N/A (audit is cross-cutting).
- **Data model:** AuditEvent.
- **Related:** Exception workflow (workflow actions are audited).

---

## 4. CFO dashboard — PRD

**Source:** `docs/product/cfo_dashboard.md`

### Goal

Provide a **dashboard for the CFO** (and other leadership) to see **revenue numbers** and **revenue per partner** (from post-recon, post-exception revenue reports), with **filters** by line of business (LOB), date range, partner, and other dimensions. Revenue and commission (we pay vs we receive) are derived from reconciled data and partner commission rules per revenue calculation and revenue reports.

### Scope

- **In scope:** Dedicated dashboard view (or role-based view) for CFO persona. **Revenue metrics:** total revenue, revenue by LOB, **revenue per partner** (from revenue reports — includes commission: we_pay vs we_receive). **Filters:** LOB, date range, **partner**, batch type. Optional: match rate and exception summary by LOB/partner; drill-down to underlying batches and transactions. Access controlled by role (e.g. CFO, finance admin). Data is tenant- and LOB-scoped.
- **Out of scope:** Custom report builder; external BI tool integration (future); approval workflows on the dashboard (handled in exception resolution).

### Key behaviors / acceptance criteria

- CFO (or user with CFO role) sees a dashboard showing **revenue numbers** (totals and by LOB) and **revenue report per partner** (commission/revenue per partner; we pay vs we receive). Revenue is calculated **after** reconciliation and exception handling per revenue calculation and revenue reports.
- **Filters:** LOB (single or multi-select), date range, **partner** (single or multi-select). Applying filters updates revenue, revenue per partner, and any reconciliation KPIs (match rate, exception count) for the selected scope.
- Dashboard shows at least: revenue by LOB (e.g. table or cards), **revenue per partner** (table or cards with partner name, commission direction, amounts); optional trend chart; optional reconciliation health for the same filter scope. Clear loading and empty states; see Design system.
- Permissions: only users with appropriate role can access CFO dashboard; data scoped to their tenant and allowed LOBs.

### References

- **Product:** Revenue calculation, Revenue reports, Partners & commission, Lines of business, Dashboard (operational dashboard).
- **Data model:** LOB, Partner; revenue from revenue calculation and revenue reports.
- **Design:** UI patterns (Dashboards).

---

## 5. Dashboard — PRD

**Source:** `docs/product/dashboard.md`

### Goal

Give users a single place to see **ingestion status**, reconciliation health (match rates, exception counts, batch status), **revenue report per partner**, and quick navigation to batches and exceptions.

### Scope

- **In scope:** **Ingestion status:** visibility into file/batch ingestion status (e.g. per file: pending, validating, stored, failed; per batch: ingestion in progress, ingested, failed with errors). List or widget of recent ingestions with status so users can see if partner files have been received and processed. **KPI cards:** match rate, open exceptions, batches in progress. List or summary of recent batches with status; drill-down to batch detail and exception list. **Revenue report per partner:** revenue/commission numbers per partner (from revenue reports, generated post-recon and post-exception); optional link or embedded summary. Filters by date, tenant (if applicable), **partner**, batch type, and **line of business (LOB)** when LOB is in use. Operational view for day-to-day reconciliation.
- **Out of scope:** Custom report builder; scheduled report delivery (future). For **revenue-focused, CFO-facing view** with revenue numbers and LOB/partner filters, see CFO dashboard.

### Key behaviors / acceptance criteria

- **Ingestion status is visible:** Dashboard shows ingestion status for partner files — at least per-file status (pending, validating, stored, failed) and per-batch ingestion state. Users can see whether recent ingestions succeeded or failed and why (e.g. validation_errors).
- Dashboard shows at least: match rate (%), open exception count, batch status breakdown (e.g. completed, in progress, failed).
- **Revenue report per partner** is available (summary or link): revenue/commission per partner from revenue reports, so users can see numbers by partner on the same dashboard.
- User can open a recon batch from the dashboard and reach exception list and resolution and reports.
- Data is scoped to the user's tenant and permissions.
- Loading and empty states are clear; see Design system and UI patterns.

### References

- **Architecture:** Data flow (reporting reads from matches/exceptions/batches).
- **Data model:** ReconBatch, Exception, Match, File / Ingestion (ingestion status), Partner.
- **Design:** Screen flows, UI patterns.
- **Related:** Ingestion (ingestion status), Revenue reports, CFO dashboard; Lines of business.

---

## 6. Exception UI enhancements — PRD

**Source:** `docs/product/exception_enhancements.md`

### Goal

Extend the batch/exception experience with **exception type** visibility, **partner and exception-type filters**, **journey graph** (Upstream → Sasai → Downstream), **bulk actions** (with scalable selection), **send to email**, and an **AI-assisted chatbot**. Supports remittance-hub and multi-side recon types where the full flow is visible.

### Scope

#### In scope

1. **Exception type** — Each exception has a **type** (category) e.g. Amount mismatch, Missing in target, Missing in source, Duplicate, Timing difference. Shown in exception **list summary** (column) and in **exception detail**. Configurable per tenant or derived from matching engine; used for **exception type filter** in the list.
2. **Bulk exception with same comment** — Maker can apply the **same resolution type and comment** to multiple exceptions in one action (bulk propose). Checker can **bulk approve** selected proposed exceptions. Same as existing bulk resolution; explicitly allow same comment for all selected.
3. **Send exception to email** — User can **send the exception** (summary + link or attachment) to one or more **email addresses** so recipients can respond (e.g. partner, ops). Optional: track "sent to" and "response received" for audit. UI: "Send to email" from exception detail or list action; modal: recipient(s), optional message, Send.
4. **AI-assisted chatbot** — **Chatbot** (e.g. right-bottom corner) for **AI-assisted** help: answer questions about exceptions, suggest resolution types, explain journey, or guide through workflow. Can be context-aware (e.g. "Explain this exception", "What resolution types apply?"). Implementation may be rule-based or LLM-backed; UI is a floating panel that opens on click.
5. **Exception and partner filters** — Exception list has **filters**: **State** (existing), **Exception type** (dropdown or multi-select from configured types), **Partner** (dropdown from batch's partners or global partner list when viewing all exceptions). Combined with search for a clear "what I need to do" view.
6. **Journey graph (Upstream → Sasai → Downstream)** — For **3-way** recon types (e.g. Remittance hub: Upstream, Sasai hub, Downstream), show the **journey as a graph** in exception detail with **three nodes and three record sections** — not only source and target. Nodes: Upstream, Sasai (hub), Downstream. **Exception detail must show all three records** (one block per side), with labels from recon type `side_definitions`. Edges represent records/legs. **Matched** legs = success styling; **unmatched / exception** legs = **warning** (e.g. amber, dashed). For 2-way recon, two nodes and two record sections are correct.
7. **Bulk batch approval** — Checker (or authorized role) can **approve multiple batches** in one action (e.g. from Batches list: select batches in "matched" or "resolution complete" state, "Bulk approve" to mark approved). Scope and policy (e.g. max N) configurable.
8. **Bulk selection (non–checkbox)** — When there are **many exceptions**, checkbox-per-row does not scale. **Selection model:**
   - **Select by filter:** "Select all matching current filters" (e.g. all Open in this batch).
   - **Select current page:** "Select all on this page" (e.g. 20).
   - **Select all in batch:** "Select all exceptions in this batch" (with count).
   - Optional: **Range selection** (e.g. Shift+click to select from last clicked to current).
   - A **selection summary** shows "N selected"; "Clear selection" resets. Bulk actions (Bulk propose, Bulk approve) operate on the current selection. No need to tick hundreds of checkboxes.

#### Out of scope (for this PRD)

- Full email threading and response parsing in-app (future).
- AI model training or custom models (use existing API or rule-based bot).

### Key behaviors / acceptance criteria

- **Exception type** appears in exception list (column) and in exception detail header/summary; filter by exception type works.
- **Bulk propose** and **bulk approve** support same comment for all selected; selection is via "Select by filter", "Select current page", or "Select all in batch" (and optional range), not only checkboxes.
- **Send to email:** User can send exception details to one or more emails; action is audited; optional "sent to" stored.
- **Chatbot** is available (e.g. bottom-right); opens a panel; can answer context-aware questions about exceptions and workflow.
- **Partner filter** and **exception type filter** are available on the exception list; combined with state and search.
- **Journey graph** is shown in exception detail for multi-side recon types; for **3-way recon, three records (one per side) are shown**, not only source and target; matched legs = success, exception legs = warning.
- **Bulk batch approval** is available from Batches list for eligible batches; action is audited.

### References

- Exception resolution, Exception workflow (domain), Exception resolution wireframe, Recon types (Upstream / Sasai / Downstream), Data model Exception.

---

## 7. Exception resolution — PRD

**Source:** `docs/product/exception_resolution.md`

### Goal

Allow users to investigate exceptions, propose resolutions (e.g. match, write-off, adjustment), and complete maker-checker approval so exceptions are closed in a governed way.

### Scope

- **In scope:** Exception list (filterable, sortable), exception detail view, "Propose resolution" (with type and comment), "Approve" / "Reject" (checker), "Close" after approval. **Graph-based resolution:** resolve one exception by linking multiple source/target records in a chain or network (e.g. one-to-many, many-to-many). **Bulk resolution:** select multiple exceptions and propose or approve in bulk per exception workflow (maker-checker still applies; each exception audited). All transitions follow the exception workflow.
- **Out of scope:** Fully automated resolution without human propose/approve (future).

### Key behaviors / acceptance criteria

- User can see open exceptions and their state; can start investigation and move to "Resolution proposed."
- Maker can propose a resolution type (match, write-off, adjustment, etc.) and optional comment; checker sees pending proposals and can approve or reject.
- Only valid state transitions are allowed; UI and API reflect domain workflow. Rejected exceptions return to investigation/open.
- **Exception detail (graph and records):** For **3-way recon types**, the journey graph and record blocks must show **three records** (one per side, e.g. Upstream, Hub, Downstream), not only source and target. For 2-way recon, two records are correct. Labels come from recon type side definitions.
- Graph-based resolution: user can attach multiple source/target records to one exception and close as a connected match set (e.g. split payments, multi-leg).
- Bulk actions: after bulk selection, **maker** has one action: **bulk-propose resolution** — choose resolution type, add comment, submit; this resolves the selected exceptions and **routes them for approval** (state → Resolution proposed). **Checker** can **bulk-approve** selected proposals. Same resolution type and comment apply to all selected; tenant policy may cap bulk size; each exception is audited individually.
- All actions are audited; see Audit logs.
- UI follows Screen flows (Exception flow) and UI patterns.

### References

- **Domain (canonical):** Exception workflow.
- **Product:** Exception workflow PRD (workflow scope); Audit logs; Exception enhancements (exception type, journey graph, bulk selection, send to email, chatbot, bulk batch approval).
- **Data model:** Exception.

---

## 8. Exception workflow — PRD

**Source:** `docs/product/exception_workflow.md`

### Goal

Define the product scope and UX for the exception lifecycle: from detection to investigation, proposal, approval, and closure, with clear states and maker-checker control.

### Scope

- **In scope:** Exceptions created by the matching engine; states and transitions as in domain exception workflow. UI to view state, assign, propose, approve/reject, and close. Notifications or list filters for "pending my action" (e.g. checker queue).
- **Out of scope:** Custom state machines per tenant (use one workflow; config for resolution types only).

### Key behaviors / acceptance criteria

- Exception states and allowed transitions match domain/exception_workflow.md exactly. No product-only states that bypass domain.
- Users see current state and available actions (e.g. "Propose resolution" when under investigation; "Approve"/"Reject" when resolution proposed and user is checker).
- Maker and checker are separate roles; maker cannot approve own proposal. See Authentication.
- All transitions are audited; see Audit logs.

### References

- **Domain (canonical):** Exception workflow — single source of truth for states and transitions.
- **Product:** Exception resolution (UI and actions), Audit logs.
- **Data model:** Exception.

---

## 9. Ingestion — PRD

**Source:** `docs/product/ingestion.md`

### Goal

Accept reconciliation input from **multiple ingestion types** (manual upload, FTP, email, web crawling, API), validate and normalize it, and store it so the matching engine can run. **At ingestion, take partner and commission configuration** so files are associated with the correct partner and commission rules are available for revenue reports. Trigger or mark batch ready for matching when ingestion completes.

### Ingestion types (all in scope)

The system supports the following **ingestion sources**. Each can be configured per partner or per recon type where applicable; admin configures connectivity (e.g. FTP host, email mailbox, API endpoint, crawl URL).

| Type | Description | Notes |
|------|-------------|--------|
| **Manual upload** | User uploads a file via the UI (select **partner**, **LOB**, recon type/side, file). | **LOB selection** is required or optional per tenant; dropdown is populated from configured LOBs (see Lines of business — LOB configuration UI). Supports CSV and other formats. |
| **FTP** | System connects to a configured FTP (or SFTP) location and pulls files on a schedule or on demand. | Admin configures host, credentials, path, schedule; files are validated and stored like manual uploads. |
| **Email** | System ingests files from a configured mailbox (e.g. partner sends reports by email; we poll or receive). | Admin configures mailbox, filters (subject, attachment type); attachments are extracted, validated, and stored. |
| **Web crawling** | System crawls or scrapes a configured URL / partner portal to obtain report files or data. | Admin configures URL, auth if needed, schedule; retrieved content is normalized and stored. |
| **API** | Partner or internal system pushes files (or record payloads) to a ReconSense ingestion API. | API endpoint(s) for push-based ingestion; same validation and storage pipeline; optional Idempotency-Key. |

- **Future (out of scope for MVP):** Direct database ingestion (read from partner DB); real-time streaming; parsing of fully unstructured documents.

### Scope

- **In scope:** All five ingestion types above. For each: validation (format, required columns, data types), normalization (e.g. date/time, decimals), storage (object store + metadata in DB). **Partner association:** each batch/file is linked to a **partner** (and optionally recon type + side). **LOB association:** at ingestion (manual upload and, where applicable, other types via config) the user or config selects a **LOB** so the batch/file is linked to that LOB; the **LOB dropdown is populated from the configured LOBs** (admin configures LOBs in Settings → Lines of business — see Lines of business). Partner commission configuration is stored for revenue reports. **Ingestion status** is tracked per file (pending, validating, stored, failed) for dashboard visibility. Association with a recon batch; "ingestion complete" state to trigger matching. Support for at least CSV; extensible for other formats. **Ingestion source** (manual | ftp | email | web_crawl | api) is recorded per file for reporting and filters.
- **Out of scope:** Real-time streaming; direct DB ingestion (future); parsing of unstructured documents (future).

### Key behaviors / acceptance criteria

- **Manual upload:** User selects **partner**, **LOB** (from configured LOBs — see LOB configuration UI), and recon type/side (if applicable), chooses file, submits; file is validated and stored. Batch and file are associated with the selected LOB for reporting and filters. **FTP:** Admin configures FTP/SFTP source per partner or channel; system pulls files on schedule (or on-demand); same validation and storage. **Email:** Admin configures mailbox; system polls or receives; attachments are extracted, validated, stored. **Web crawling:** Admin configures URL/schedule; system retrieves content, normalizes to file/records, validates, stores. **API:** Caller posts file or payload to ingestion API (e.g. multipart or JSON); same validation and storage; Idempotency-Key supported for API and manual.
- User or system can submit a file via any of the five types; **partner** (and recon type/side where applicable) is selected or derived from config. Partner's commission configuration is taken at ingestion and associated with the batch/file for revenue reporting.
- System validates and returns clear errors (e.g. missing column, invalid date). **Ingestion status** is updated: pending → validating → stored (or failed with validation_errors). Status is visible on the dashboard. **Ingestion source** (manual, ftp, email, web_crawl, api) is stored per file for filters and reporting.
- Valid files are stored; metadata (row count, status, storage path, partner_id, **source_type**) is recorded. Batch is updated to "ingested" or equivalent so matching can run.
- Idempotency: duplicate upload of same file/batch is handled (e.g. reject or overwrite by policy); API and manual support Idempotency-Key header.
- See Data flow, Data model (File / Ingestion, ReconBatch, Partner), Partners & commission, Revenue reports.

### References

- **Architecture:** Data flow, Service architecture (Ingestion service).
- **Data model:** File / Ingestion, ReconBatch, LOB.
- **Design:** Screen flows (Ingestion flow). **LOB at ingestion:** LOB selector on ingestion screen; options come from LOB configuration (Settings → Lines of business).

---

## 10. Lines of business (LOB) — PRD

**Source:** `docs/product/lines_of_business.md`

### Goal

Support reconciliation and reporting **by line of business** so that revenue and reconciliation health can be viewed separately per LOB (e.g. Product A vs Product B, Region X vs Region Y). Enables CFO and leadership to see numbers and filters by LOB. **System admin configures LOBs** via a dedicated UI; **LOB selection is available at ingestion** (and batch creation, filters) so users assign work to the correct LOB.

### Scope

- **In scope:** LOB as a first-class entity per tenant. **LOB configuration UI:** Admin can create and edit LOBs in Settings → Lines of business (list, Add LOB, Edit LOB; form: Name required, Code optional). Batches and transactions can be assigned to an LOB (`lob_id`). **At ingestion** (manual upload and, where applicable, other types): user selects **LOB** from a dropdown populated from configured LOBs. Recon types can optionally be linked to an LOB. All reconciliation runs, matches, exceptions, and **revenue aggregation** can be filtered and reported by LOB. UI: **LOB selector on ingestion**, dashboard, batch creation, and reports; config can be LOB-specific (e.g. default rules per LOB).
- **Out of scope:** Hierarchical LOB (parent/child) in MVP; LOB-level access control (future).

### LOB configuration UI

- **Entry:** Admin goes to **Settings → Lines of business** (or Config → LOBs). **List view:** Table of LOBs with columns Name, Code, Actions (Edit). "Add LOB" button.
- **Create / Edit:** Form with **Name** (required), **Code** (optional). Save; validate (e.g. name non-empty, code unique if present). On success: return to list or show "LOB saved." Inline validation for errors.
- **Usage:** Configured LOBs appear in the **LOB dropdown at ingestion** (manual upload), in batch creation, and in dashboard/report filters. Users cannot create ad-hoc LOBs during ingestion; they must choose from admin-configured LOBs (or "No LOB" / tenant-level if allowed).
- See Config flows §5 (LOB) and Admin configuration.

### Key behaviors / acceptance criteria

- **Admin** can define multiple lines of business (name, optional code) via the **LOB configuration UI**. Each batch is associated with one LOB or "tenant-level" (no LOB). **At ingestion**, user selects LOB from the dropdown (populated from configured LOBs).
- Transaction records carry LOB (from batch or override) so that matched/reconciled amounts can be aggregated by LOB for revenue calculation and CFO dashboard.
- Dashboard and reports support filter by LOB; revenue and match rates are available per LOB.
- Data model: Line of Business (LOB), ReconBatch, Transaction.

### References

- **Product:** Ingestion (LOB selection at ingestion), Revenue calculation, CFO dashboard, Admin configuration.
- **Design:** Config flows §5 (LOB configuration flow).
- **Data model:** LOB.

---

## 11. Matching engine — PRD

**Source:** `docs/product/matching_engine.md`

### Goal

Run the reconciliation matching for a batch: compare source and target records using configured rules and tolerances, produce matches and exceptions, and persist results for reporting and exception handling.

### Scope

- **In scope:** Execution of matching per matching rules and tolerance logic. Input: batch + config (rules, tolerance). Output: match pairs and unmatched records (exceptions). Deterministic and repeatable for same input. API or job to "run matching" for a batch; state transition to "matched" or "failed" with error info.
- **Out of scope:** UI for defining rules (see Matching rules PRD); real-time matching during ingestion (batch-based only for now).

### Key behaviors / acceptance criteria

- Matching run reads source and target data for the batch, applies rule set and tolerance config, writes Match and Exception records. Unmatched records become exceptions per exception workflow.
- Same batch + same config ⇒ same results (deterministic). Re-run overwrites or replaces results for that batch.
- Failures (e.g. missing data, config error) set batch status to failed and record error; no partial match state.
- See Data flow and Data model (Match, Exception).

### References

- **Domain (canonical):** Matching rules, Tolerance logic.
- **Product:** Matching rules PRD (config UI); Exception workflow.
- **Data model:** Match, Exception, ReconBatch.

---

## 12. Matching rules — PRD

**Source:** `docs/product/matching_rules.md`

### Goal

Allow users to configure how source and target records are matched: rule types (exact, contains, multi-field), field selection, and priority. Config is used by the matching engine; behavior is defined in domain matching rules.

### Scope

- **In scope:** UI and/or API to create and edit rule sets (per tenant or batch type). Each rule: type (exact, contains, multi-field), field(s), options (e.g. trim, case-sensitive). Order/priority of rules. Optional: auto-detect fields (suggest references, amounts) for user to confirm. Stored config is referenced by batch at run time.
- **Out of scope:** Custom scripting; rule versioning and A/B testing (future).

### Key behaviors / acceptance criteria

- User can define a list of rules with type and parameters. Order defines evaluation priority; engine behavior follows domain/matching_rules.md.
- Validation: invalid config (e.g. unknown field, missing required param) is rejected with clear message.
- Saved config can be applied to a batch (or set as default for a batch type). Matching engine uses this config; see Matching engine PRD.
- Optional: suggest reference/amount columns from sample data; user confirms or edits.

### References

- **Domain (canonical):** Matching rules.
- **Product:** Matching engine; Tolerance matching (amount rules use tolerance).
- **Data model:** Config.

---

## 13. Multitenancy — PRD

**Source:** `docs/product/multitenancy.md`

### Goal

Support multiple tenants on the same deployment with strict data isolation: each tenant sees only their own batches, exceptions, users, and config. Auth and all queries are tenant-scoped.

### Scope

- **In scope:** Tenant entity; all core data (users, batches, exceptions, matches, config, audit) scoped by `tenant_id`. Login and API resolve tenant from user (or context); every read/write filters by tenant. No cross-tenant access.
- **Out of scope:** Tenant-specific branding (future); tenant provisioning UI (can be minimal for MVP); usage-based billing (future).

### Key behaviors / acceptance criteria

- Every API request that touches data has a resolved tenant (from auth/session). Backend never returns or updates another tenant's data.
- Data model and queries consistently use `tenant_id`; see Data model. Architecture: Service architecture (multi-tenancy).
- New tenant onboarding (manual or API) creates tenant and optionally admin user; no shared default data.

### References

- **Architecture:** Service architecture (Multi-tenancy).
- **Data model:** Tenant; all other entities reference `tenant_id`.
- **Product:** Authentication (tenant resolved at login).

---

## 14. Partners & commission — PRD

**Source:** `docs/product/partners_and_commission.md`

### Goal

Manage **partners** we receive files from and their **commission configuration**. Some partners we **pay** commission to; others we **receive** commission from. Commission rules (fixed rate or slabs) are configured per partner and used to generate **revenue reports per partner** after reconciliation and exception handling.

### Scope

- **In scope:** Partner as first-class entity (name, code, optional LOB). **Assignment to recon type and side:** Admin can assign a partner to a recon type and a **side** (e.g. Sasai Remit B2C → Payout reports; Remittance hub → Upstream) so ingestion and batches show the right partners per side; see Admin configuration. **Commission direction:** `we_pay` or `we_receive`. **Commission rules:** fixed or slabs. Optional **commission context** (e.g. collections, payouts, upstream, downstream) for reporting. Configuration is captured per partner. When partner files are ingested, batch/file is linked to partner and (when applicable) recon type + side; commission config is used for revenue reports. Commission rules apply to reconciled amounts only.
- **Out of scope:** Per-transaction overrides; multi-currency commission (use same currency as amount or define separately); commission settlement/payment execution (reporting only in this product).

### Key behaviors / acceptance criteria

- Tenant can create/edit partners and set commission direction (we_pay | we_receive) and commission rules.
- **Fixed rule:** single rate (e.g. 1%) applied to a designated amount field (e.g. transaction amount, net) on reconciled records.
- **Slab rules:** ordered tiers by amount (e.g. min_amount, max_amount, rate%). First matching slab applies. Example: 0–1000 → 1%, 1000–5000 → 0.8%, 5000+ → 0.6%.
- At **partner file ingestion**, batch and file are associated with the partner (`partner_id`). Partner's commission config is stored and used when generating revenue reports; it is not re-read from partner at report time (snapshot or current config per product choice).
- Data model: Partner. See Revenue reports for how commission is used.

### References

- **Product:** Ingestion (partner at ingestion), Revenue reports.
- **Data model:** Partner.

---

## 15. Recon batch — PRD

**Source:** `docs/product/recon_batch.md`

### Goal

Manage the lifecycle of a single reconciliation run: create batch, associate ingestion, run matching, handle exceptions, and track state and retries so operations and reporting have a clear unit of work.

### Scope

- **In scope:** Batch creation (manual or triggered by ingestion), states (e.g. created, ingested, matching, matched, failed), transition triggers (e.g. ingestion complete → run matching). Retry: re-run matching on same batch; idempotent where possible. List batches, filter by status/date; drill into batch detail (matches, exceptions, files).
- **Out of scope:** Automatic scheduling (future); cross-batch aggregation (reporting only).

### Key behaviors / acceptance criteria

- Batch has a clear state machine; state transitions align with Data flow. Failed state stores error reason; user can fix and retry (e.g. re-run matching).
- Ingestion completion (or file association) marks batch ready for matching; "Run matching" triggers matching engine; result updates batch state and creates/updates matches and exceptions.
- List/detail views are tenant-scoped; see Multitenancy. Data model: ReconBatch.

### References

- **Architecture:** Data flow, Service architecture.
- **Data model:** ReconBatch, File / Ingestion.
- **Product:** Ingestion, Matching engine, Exception workflow.

---

## 16. Recon types — PRD

**Source:** `docs/product/recon_types.md`

### Goal

Allow **system admin / configuration users** to define **reconciliation types** (recon types) with explicit **names**, **number of sides** (2-way or 3-way), **labels per side**, and **partner assignment**. So the product view is **seamless**: users see business-meaningful names (e.g. "Sasai Remit B2C", "Remittance hub", "Billers for wallet") and the correct data sources/sides (e.g. Collection Reports, System transactions, Payout reports) instead of generic "Source/Target". Commission can be configured per side or per partner within a recon type.

### Scope

- **In scope:** **Recon type** as a first-class configurable entity. Admin defines: display name, optional code, **number of sides** (2 or 3), **label for each side** (e.g. "Collection Reports", "Transaction (system)", "Payout reports"). **Partners** are assigned to a recon type and to a **side** (e.g. which side they feed: collection, payout, upstream, downstream, biller, wallet). **Commission** can be configured per side or per partner (e.g. collections commission vs payouts commission; upstream vs downstream). **Recon batches** are created under a recon type; dashboard, ingestion, and reports show the recon type name and side labels so the view is seamless. Optional: link recon type to an **LOB** so LOB filters show the right recon types.
- **Out of scope:** More than 3 sides in MVP; dynamic side count per batch.

### Three recon type examples (reference)

1. **LOB Sasai Remit B2C (3-way)** — Sides: Collection Reports, Transaction (system), Payout reports. Commission for collections and payouts. Use: Reconcile collections, internal system ledger, and partner payout reports.
2. **Remittance hub (3-way)** — Sides: Upstream partners, Sasai Remit hub transactions (system), Downstream. Commission for upstream and downstream. Use: Reconcile upstream, hub, and downstream.
3. **Billers for wallet and bill payments (2-way)** — Sides: Internal wallets transactions, Biller files / reports. Commission per biller partner. Use: Reconcile internal wallet transactions with biller files.

### Key behaviors / acceptance criteria

- **Admin** can create/edit **recon types** (name, code, number of sides, label per side). Side labels are free text or from a preset.
- **Admin** assigns **partners** to a recon type and to a **side**. When user creates a batch or uploads a file, they choose recon type and side (or partner, which implies side); UI shows the configured labels.
- **Commission** per partner (or per side) is configured; recon type can have **default commission context** so revenue reports can break down by side. See Partners & commission and Revenue reports.
- **Dashboard, ingestion, batches, and reports** use recon type name and side labels. No hard-coded "Source/Target" when a recon type is selected; labels come from config.
- **Seamless view:** A configuration user can set up the three recon types above (and others) with correct names and partner assignment; operational users then see only the configured names and structure.

### Data model (summary)

- **ReconType:** id, tenant_id, name, code, number_of_sides (2|3), side_definitions (JSON), optional lob_id, created_at, updated_at.
- **Partner:** add recon_type_id (optional) and side_key (optional) or **PartnerReconType** join.
- **ReconBatch:** add recon_type_id; batch inherits labels and structure from recon type.
- **File / Transaction:** type or side_key can reference recon type's side when recon type is set.

### References

- Lines of business (LOB can link to recon types), Partners & commission, Revenue reports, Admin configuration.

---

## 17. Revenue calculation — PRD

**Source:** `docs/product/revenue_calculation.md`

### Goal

**Automatically calculate revenue from reconciled files** (matched transactions) **after reconciliation and exception handling**. Revenue is available per line of business (LOB) and **per partner**; partner **commission rules** (fixed % or slabs) are used to build **revenue reports per partner**. Results are surfaced on the Dashboard and CFO dashboard.

### Scope

- **In scope:** Designation of which amount field(s) on **reconciled** (matched and, where applicable, exception-resolved) transactions represent **revenue** or the base for commission. Only **post-recon and post-exception** state counts: unmatched/open exceptions do not contribute until resolved. Aggregation is by LOB, by **partner**, and time period (e.g. day, month). **Partner commission** (fixed or slab rules) is applied per Partners & commission to produce revenue reports per partner. Results are available for the Dashboard, CFO dashboard, and export/reports. Calculation can be run on batch completion or on-demand; stored aggregates for fast dashboard load.
- **Out of scope:** Revenue recognition rules (e.g. ASC 606); manual revenue entry; revenue from non-reconciled sources in this product (future).

### Key behaviors / acceptance criteria

- Config per tenant (or per LOB): which transaction amount field(s) = revenue (or base for commission). Only **reconciled** (matched and closed; exceptions resolved) records contribute. **Post-recon and post-exception** = final closed state only.
- Revenue is computed and stored (or computed on read) **by LOB** and **by partner**, so each line of business and each partner have separate revenue/commission numbers. Partner commission rules (fixed % or slabs) are applied per revenue reports.
- CFO dashboard and reports show revenue totals, trends, and **revenue per partner**; filters include LOB, date range, partner. See CFO dashboard and Revenue reports.
- Data sources: Match + Transaction with `lob_id`, `partner_id` (via batch), and designated revenue/amount field(s); Partner (commission config).

### References

- **Product:** Lines of business, Revenue reports, Partners & commission, CFO dashboard.
- **Data model:** Transaction, Match, LOB, Partner.

---

## 18. Revenue reports — PRD

**Source:** `docs/product/revenue_reports.md`

### Goal

Generate **revenue reports** **after** reconciliation and exception handling. Use partner **commission configuration** (fixed % or slabs) to compute commission/revenue per partner. Reports are **per partner** and displayed on the **Dashboard** and **CFO dashboard**.

### Scope

- **In scope:** Revenue reports are generated from the **post-recon, post-exception** state: only transactions that are **reconciled** (matched and, if they were exceptions, resolved and closed) contribute. Commission rules per Partners & commission (fixed rate or slabs) are applied to reconciled amounts to compute commission/revenue per partner. **Output:** revenue report per partner (and optionally by LOB, period). Reports are available in the **Dashboard** (operational view) and **CFO dashboard** (leadership view). Filters: partner, LOB, date range. Report can show: we_pay commission (outflow) vs we_receive commission (revenue inflow) per partner.
- **Out of scope:** Report scheduling/delivery (future); export format details (CSV/PDF) defined elsewhere; commission settlement/payment (reporting only).

### Key behaviors / acceptance criteria

- **When:** Reports are run after reconciliation and exception handling (on batch completion or on-demand). Only **reconciled** data (matched + exceptions closed) is included; open exceptions do not contribute.
- **Commission:** For each partner, apply that partner's commission rules (fixed or slabs) to the designated amount field on reconciled transactions for that partner's batches. Result is commission amount; direction (we_pay vs we_receive) determines whether it appears as cost or revenue in the report.
- **Per-partner view:** Revenue report shows at least: partner name, commission direction, reconciled amount (base), commission (amount), period. Optional: by LOB, by batch, by **recon type** and **side** (e.g. collections vs payouts for Sasai Remit B2C; upstream vs downstream for Remittance hub) when recon types and partner-side assignment are configured.
- **Dashboard:** Operational dashboard shows **ingestion status** and **revenue report per partner** (or link to report). See Dashboard.
- **CFO dashboard:** Revenue numbers and **revenue per partner** (from these reports); filters include partner, LOB, date. See CFO dashboard.
- Data sources: Match, Transaction, Partner (commission config), ReconBatch (partner_id, status).

### References

- **Product:** Partners & commission, Recon types, Revenue calculation, Dashboard, CFO dashboard.
- **Data model:** Partner, ReconType, File / Ingestion (ingestion status).

---

## 19. Tolerance matching — PRD

**Source:** `docs/product/tolerance_matching.md`

### Goal

Allow users to configure amount (and numeric) tolerances used during matching so that small differences (rounding, fees) still count as a match. Behavior is defined in domain tolerance logic; this PRD covers product scope and config UX.

### Scope

- **In scope:** UI and/or API to configure tolerance per tenant or batch type: absolute value, percentage, or both. Per-field tolerance (e.g. gross amount 1%, fee amount 0.01 absolute). Config is stored and used by matching engine; evaluation follows tolerance logic.
- **Out of scope:** Per-transaction overrides; currency conversion rules (define separately if needed).

### Key behaviors / acceptance criteria

- User can set absolute and/or percentage tolerance; can assign to specific amount fields. Validation: non-negative values; percentage 0–100 or similar.
- Saved tolerance config is part of (or linked from) rule/config used at match time. Engine applies it per domain/tolerance_logic.md.
- UI clearly explains effect (e.g. "Amounts within 0.01 or 1% will match"). See Tolerance logic for semantics.

### References

- **Domain (canonical):** Tolerance logic.
- **Product:** Matching engine, Matching rules.
- **Data model:** Config.

---

## 20. User management — PRD

**Source:** `docs/product/user_management.md`

### Goal

Provide **screens for all personas and login types**: (1) **Login** — email/password, SSO, and MFA entry so users can sign in; (2) **User management** — Admin can list, create, and edit users and assign **role**, **tenant**, and optional **LOB access** so the right people have the right access; (3) **User profile / account** — any logged-in user can view their profile and, where applicable, change password or manage MFA. Roles align with personas and RBAC.

### Personas and roles (mapping)

| Persona | Role(s) | Login types | Primary screens after login |
|--------|---------|-------------|-----------------------------|
| **Operations / Recon analyst** | Maker, Checker, or Viewer | Email/password or SSO | Dashboard, Ingestion, Batches, Exceptions |
| **Maker** | Maker | Email/password or SSO | Dashboard, Exceptions (propose), Batches |
| **Checker** | Checker | Email/password or SSO (+ MFA recommended) | Dashboard, Exceptions (approve/reject) |
| **CFO / Finance leadership** | CFO | Email/password or SSO | CFO dashboard, Reports |
| **Admin / Configurator** | Admin | Email/password or SSO (+ MFA recommended) | Settings (Recon types, Partners, LOB, Users, Rules, Tolerance), Dashboard |
| **Auditor / Compliance** | Viewer or Auditor | Email/password or SSO | Audit log, Reports |

All roles use the **same login screen**; login type (email/password vs SSO) is chosen on the login page or determined by tenant/org config.

### Login types (supported in UI)

| Login type | UI / flow | Notes |
|------------|-----------|--------|
| **Email + password** | Login page: Email and Password fields, "Sign in". Optional "Forgot password?". | Primary for non-SSO tenants. Passwords never logged; hashed at rest. |
| **SSO (SAML 2.0 / OIDC)** | Login page: "Sign in with SSO" or "Sign in with [Org name]". Redirect to IdP; return with token. | Tenant or org can be selected first then redirect to IdP. |
| **MFA (TOTP)** | After password or SSO: "Enter code" (6-digit) or "Use authenticator app". Optional "Remember this device". | Recommended for Checker, Admin. Can be enforced per tenant/role. |

**Single login screen** can offer: Email + Password (default); Sign in with SSO; after first factor, if MFA required: MFA step; Forgot password?; Remember me (optional).

### Scope

#### In scope

- **Login screen(s):** One login page supporting email/password and SSO entry; MFA step when required. Clear labels and errors. Redirect to dashboard (or tenant default) after success.
- **User management (Admin only):** List users (tenant-scoped), Add user, Edit user. Per user: email, display name (optional), **role** (Admin, Maker, Checker, Viewer, CFO), **tenant** (if multi-tenant), optional **LOB access**. Deactivate user (no delete; revoke access). Audit: user created/updated/deactivated.
- **User profile / account:** Logged-in user can open Profile from header. View: email, display name, role, tenant. If email/password: "Change password". If MFA available: "Manage two-factor". No edit of role/tenant (Admin only in User management).
- **Role-based visibility:** UI shows/hides menu items and actions by role. See Security and compliance.

#### Out of scope

- Self-service registration (users created by Admin only unless otherwise defined).
- Multiple tenants per user (one user → one tenant in MVP; can extend later).
- Fine-grained resource permissions (e.g. per-batch); role-level only for MVP.

### Key behaviors / acceptance criteria

- **Login:** Unauthenticated user sees login page. Email/password or SSO completes; if MFA required, user sees MFA step. On success, redirect to app. On failure, clear message.
- **User management:** Admin opens Settings → Users. Sees list of users (email, name, role, tenant, status). Can Add user and Edit user (change role, LOB access, deactivate). Changes audited.
- **User profile:** Any user can open Profile; sees own info and can change password (if email/password) or manage MFA. Role/tenant are read-only.
- **Personas:** Each persona has a mapped role; after login they see the screens appropriate to that role. Same login screen for all; different post-login experience by role.

### References

- Authentication, Security and compliance (RBAC, login types), Personas, Admin configuration, Wireframes: Login, User management, User profile, Data model: User, Tenant.

---

*End of combined PRD. Original files: `docs/product/*.md`.*
