# ReconSense Platform — Requirements Document

This document describes **what** the platform does: goals, problems, solutions, and acceptance criteria. It is derived from the implemented source and excludes implementation detail (how) and sample/test data. No UI descriptions are included.

---

## 1. Authentication & Authorization

### 1.1 Goals

- Restrict platform access to identified users.
- Associate each request with a user and tenant for data scoping.
- Support role-based differentiation (Admin, Maker, Checker, Viewer, CFO).

### 1.2 Problems

- Unauthenticated access must be blocked.
- Data and actions must be attributable to a user and scoped by tenant.
- Configuration and operational actions must be restricted by role.

### 1.3 Solution (What)

- **Login:** Authenticate by email and password or SSO. Return the authenticated user (id, email, displayName, role, tenantId, tenantName). Reject invalid credentials or inactive users.
- **Session / identity:** Every authenticated request carries a user identifier (e.g. header). A “current user” endpoint returns the same user profile when the identifier is valid.
- **Tenant isolation:** All tenant-scoped data is filtered by the user’s tenant. No cross-tenant visibility.
- **User management:** Users can be listed, created, and updated. A user has: email, displayName, role, tenantId, optional LOB access (lobIds), and status (e.g. Active). Users can be deactivated via status. Only one tenant is enforced in the current implementation.
- **Roles:** Admin, Maker, Checker, Viewer, CFO. Role is stored per user; enforcement of who can perform which action (e.g. Settings, approvals) is defined by product/security policy.

### 1.4 Acceptance Criteria

- Unauthenticated requests to protected resources receive an appropriate error.
- Login returns a single user object with id, email, displayName, role, tenantId, tenantName.
- Current-user endpoint returns the same profile when a valid user identifier is supplied.
- User list and CRUD are scoped to the same tenant.
- User records include role and LOB access; status supports deactivation.

---

## 2. Ingestion

### 2.1 Goals

- Ingest transaction data from multiple channels (manual, email, SFTP, website crawling).
- Create batches and files and parse CSV content into transaction records.
- Attach ingestion to a recon cycle when LOB (and optional business date) is provided so matching can run in context.

### 2.2 Problems

- Data arrives via different mechanisms and must be normalized into a common batch/file/transaction model.
- Batches must be linkable to a recon cycle (LOB + date) for progressive reconciliation.
- Each ingestion event must be auditable.

### 2.3 Solution (What)

- **Ingestion methods:** Four methods are supported: Email, Website crawling, SFTP, Manual. A methods endpoint describes these for consumers.
- **Manual upload:** Accept a file upload with optional batchId, partnerId, lobId, side. Create or attach to a batch; create a file record (sourceType: manual); parse CSV and create transaction records. If lobId is provided, get or create a recon cycle for that LOB (and optional business date) and attach the batch to it; trigger matching for that cycle after ingestion.
- **Email ingestion:** Accept a file (multipart or JSON with base64 fileContent and fileName). Require a valid partnerId. Create batch and file (sourceType: email), parse CSV, create transactions. If lobId is provided, attach to recon cycle and trigger matching. Audit the ingestion event.
- **SFTP poll:** Accept partnerId and optional lobId, side. Produce CSV content and create batch, file (sourceType: sftp), and transactions. If recon cycle exists, trigger matching. Audit the event.
- **Website crawling trigger:** Accept partnerId, optional lobId, url. Produce CSV content and create batch, file (sourceType: website_crawling), and transactions. Audit the event.
- **File record:** Each file has tenantId, batchId, partnerId (optional), type/side, originalFilename, storagePath, rowCount, status, sourceType, createdAt.
- **Transaction creation:** CSV is parsed; headers are normalized (e.g. ref/id, amount, currency, date). One transaction per row with batchId, reconCycleId (if batch is cycle-scoped), lobId, side, externalReference, amount, currency, date, rawData, and initial reconciliationState derived from side (e.g. source_only, target_only, upstream_only, sasai_only, downstream_only).
- **Batch:** Created with tenantId, partnerId, lobId, reconTypeId, reconCycleId (when applicable), state (e.g. created, ingested), matchCount, exceptionCount, fileIds. State is set to ingested when file/transactions are created.

### 2.4 Acceptance Criteria

- Manual upload with file and optional batchId, partnerId, lobId, side creates/updates a batch, creates a file and transactions, and optionally attaches to a recon cycle and triggers matching.
- Email, SFTP, and website-crawling ingestion create batch, file (with correct sourceType), and transactions; email and SFTP support recon cycle attachment and matching trigger when lobId is provided.
- Files have sourceType (manual, email, sftp, website_crawling).
- Transactions have side and initial reconciliationState consistent with side (2-way or 3-way).
- Ingestion events that create files are audited with actor, action, entity type/id, and relevant payload (e.g. batchId, reconCycleId).

---

## 3. Matching

### 3.1 Goals

- Match source and target (and optionally hub) records by reference and amount within tolerance.
- Support 2-way (source vs target) and 3-way (upstream, sasai/hub, downstream) reconciliation.
- Support both batch-scoped matching (legacy) and recon-cycle–scoped matching (progressive). Update batch and cycle state and counts; create matches and exceptions.

### 3.2 Problems

- Unmatched records must become exceptions; matched pairs must be recorded.
- 3-way flows require matching upstream↔sasai, sasai↔downstream, and end-to-end linkage.
- Amount differences within a defined tolerance must still count as matched. Source-only or target-only batches must produce exceptions for every record.

### 3.3 Solution (What)

- **Tolerance:** A fixed amount tolerance (e.g. 0.01) is used. Two amounts match if their absolute difference is within this value.
- **Matching keys:** Matching is by normalized external reference (trimmed, lowercased) and amount (within tolerance). No configurable rule sets in the current implementation; logic is reference + amount.
- **2-way (batch or cycle):** Transactions with side source/upstream are matched to side target/downstream. For each source record, find a target with same reference and amount within tolerance; if found, create a match and mark both records used. Unmatched source records produce “Missing in target” exceptions; unmatched target records produce “Missing in source” exceptions. If only source or only target records exist, every record produces an exception (Missing in target or Missing in source).
- **3-way (batch or cycle):** Sides are upstream, sasai (or hub), downstream. Stage 1: upstream↔sasai by reference and amount. Stage 2: sasai↔downstream by reference and amount. Stage 3: end-to-end — a sasai record linked to both an upstream and a downstream match forms a full chain; all three records are marked fully reconciled. Unmatched upstream, sasai, or downstream records produce exceptions (Missing in target, Missing in source, or Amount mismatch as applicable). Exception records may carry journey state (which leg is matched vs exception).
- **Batch-scoped run:** Run matching for a single batch. Clear existing matches and exceptions for that batch; recompute matches and exceptions; set batch state to matched (or failed on error); set batch matchCount and exceptionCount.
- **Cycle-scoped run:** Run matching for a recon cycle. Clear existing matches and exceptions for that cycle; create a recon run record (triggerType e.g. file_arrival, state running then completed); run 2-way or 3-way logic over all transactions in the cycle; update each transaction’s reconciliationState (e.g. fully_reconciled, exception, upstream_matched_sasai, sasai_matched_downstream); create matches with optional stage (upstream_sasai, sasai_downstream, end_to_end) and optional hubRecordId; create exceptions; update recon run with matchCount, exceptionCount, transactionsProcessed; update cycle status and updatedAt; update all batches in the cycle (state, matchCount, exceptionCount).
- **Match record:** id, batchId, reconCycleId (optional), sourceRecordId, targetRecordId, hubRecordId (optional), stage (optional), matchedAt.
- **Exception record:** id, batchId, reconCycleId (optional), tenantId, exceptionType (e.g. Missing in target, Missing in source, Amount mismatch), state, sourceRecordId, targetRecordId, amount, currency, sourceRef, targetRef, createdAt, optional journey.

### 3.4 Acceptance Criteria

- Running matching for a batch clears that batch’s matches and exceptions and recomputes them; batch state becomes matched and counts are updated.
- Running matching for a cycle creates a recon run, clears cycle matches/exceptions, recomputes over all cycle transactions, updates transaction reconciliationState, creates matches (with stage for 3-way) and exceptions, updates run and cycle and all cycle batches.
- 2-way: matching by reference + amount within tolerance; unmatched source → Missing in target; unmatched target → Missing in source.
- 3-way: upstream↔sasai, sasai↔downstream, then end-to-end linkage; unmatched records in any leg produce exceptions with appropriate type.
- Source-only or target-only data produces exceptions for every record (Missing in target or Missing in source).

---

## 4. Exception Handling Workflows

### 4.1 Goals

- Exceptions are the unit of work for investigation and resolution.
- Support state transitions (e.g. Open → Resolution proposed → Approved/Rejected → Closed).
- Support maker-checker: proposal (resolution type, comment) and approval/rejection by another role.
- Exceptions are queryable by batch, cycle, state, partner; enrichable with batch name, partner name, and source/target (and upstream/downstream) record data.

### 4.2 Problems

- Exceptions must be visible with full context (batch, partner, source and target record fields).
- Resolution requires proposed resolution (type, comment) and approval or rejection.
- Assignee and proposal metadata must be stored and audited.

### 4.3 Solution (What)

- **Exception model:** Each exception has id, batchId, reconCycleId (optional), tenantId, exceptionType, state, sourceRecordId, targetRecordId, amount, currency, sourceRef, targetRef, proposal (e.g. proposedBy, proposedAt, resolutionType, comment), assignedToId, assignedToName, resolutionType, resolutionComment, closedAt, createdAt, updatedAt, optional journey.
- **List exceptions:** Filter by batchId, reconCycleId, state, partnerId (via batch). Return list enriched with batchName, partnerName, sourceRecord, targetRecord, and for 3-way upstreamRecord, sasaiRecord, downstreamRecord (derived from source/target and side).
- **Get exception:** Return one exception by id with the same enrichment.
- **Update exception:** Patch or put to update state, proposal, assignedToId, assignedToName, resolutionType, resolutionComment, closedAt. Only allowed fields are updatable. Each update is audited (actor, exception_updated, entity exception, id, payload).
- **Approvals list:** A dedicated endpoint returns exceptions in state “Resolution proposed” with batch and partner info and proposal details (proposedBy, proposedAt, resolutionType, comment) for checker review.
- **State and workflow:** Exceptions move through states such as Open, Resolution proposed, Approved/Rejected, Closed. Proposal data is stored on the exception; approval/rejection is an update of state (and optionally resolutionType, resolutionComment, closedAt). No separate approval entity; the exception record holds workflow state.

### 4.4 Acceptance Criteria

- Exceptions can be listed with filters (batchId, reconCycleId, state, partnerId) and returned with batch name, partner name, and source/target (and upstream/downstream) record data.
- Single exception by id returns the same enrichment.
- Exception can be updated (state, proposal, assignment, resolution fields); updates are audited.
- Approvals endpoint returns exceptions in “Resolution proposed” with proposal and batch/partner context.

---

## 5. Visual Information & Status Tracking

### 5.1 Goals

- Expose reconciliation progress and open exception counts at batch and recon-cycle level.
- Provide a flow representation for a recon cycle (collection/source partners, center, payout/target partners) with ingestion and reconciliation state and exception counts per partner.
- Expose transaction-level reconciliation state for 2-way and 3-way (e.g. source_only, fully_reconciled, exception, upstream_matched_sasai, sasai_matched_downstream).

### 5.2 Problems

- Users need to see how much of a cycle is reconciled and how many exceptions remain.
- Users need to see which partners have data, which are reconciled, and which have exceptions—without exposing implementation details.

### 5.3 Solution (What)

- **Batch:** Each batch has state (created, ingested, matching, matched, failed), matchCount, exceptionCount, and optional errorReason. Batch list/detail can include partnerName and lobName.
- **Recon cycle list:** List cycles filtered by lobId, businessDate. Each cycle returns progress: transactionCount, matchCount, openExceptionCount, upstreamMatchedPct, downstreamMatchedPct, endToEndPct, progressPct. Progress is computed from transaction reconciliationState (2-way: proportion fully_reconciled; 3-way: upstream matched to sasai, sasai to downstream, and end-to-end fully_reconciled).
- **Recon cycle detail:** Single cycle by id with same progress and lobName; plus batchIds and lastRun (latest recon run: id, startedAt, state, matchCount, exceptionCount).
- **Recon cycle progress endpoint:** Returns only the progress metrics for a cycle.
- **Recon cycle flow:** An endpoint returns a flow graph payload for the cycle: centerLabel (e.g. Sasai Remit), collectionNodes, payoutNodes, progressPct, openExceptionCount. Each node is a partner with partnerId, name, logoUrl, ingestionState (ingested vs ingesting), reconciliationState (reconciled vs reconciling), exceptionCount. Collection nodes are partners that have contributed upstream/source data; payout nodes are partners that have contributed downstream/target data; derivation uses batch file types (side) and optional LOB partner list.
- **Transactions:** List by batchId or reconCycleId. Each transaction has reconciliationState so consumers can show status (e.g. pending, matched, exception) and stage (for 3-way).
- **Recon run:** Cycle-scoped matching creates a recon run record (id, reconCycleId, triggerType, startedAt, finishedAt, state, matchCount, exceptionCount, transactionsProcessed). Last run is exposed on cycle detail for “last run” visibility.

### 5.4 Acceptance Criteria

- Batch state and match/exception counts are available on batch list and detail.
- Recon cycle list and detail expose progress metrics (transactionCount, matchCount, openExceptionCount, upstreamMatchedPct, downstreamMatchedPct, endToEndPct, progressPct).
- Cycle flow endpoint returns collection nodes, payout nodes, center label, progressPct, openExceptionCount; each node has ingestion state, reconciliation state, and exception count.
- Transactions listable by batch or cycle with reconciliationState.
- Last recon run for a cycle is available (startedAt, state, matchCount, exceptionCount).

---

## 6. Admin Configuration

### 6.1 Goals

- Central configuration for lines of business (LOB), partners, recon types, and users so that operational views use consistent names and structure (sides, labels).
- All configuration is tenant-scoped and auditable (audit covered in Section 8).

### 6.2 Problems

- Reconciliation structure (2-way vs 3-way, side labels) and partner/LOB setup must be defined in one place and used everywhere (ingestion, batches, cycles, flow, reports).

### 6.3 Solution (What)

- **Lines of business (LOB):** Create, read, update, delete LOBs. Each LOB has id, tenantId, name, code (optional), reconLegs (2 or 3), sideLabels (array of { key, label }), createdAt, updatedAt. Default side labels: for 3 legs — Upstream, Sasai, Downstream; for 2 — Source, Target. LOBs drive LOB selection at ingestion, batch/cycle creation, and filters; reconLegs and sideLabels define sides used in matching and flow.
- **Partners:** Create, read, update, delete partners. Each partner has id, tenantId, name, code, logoUrl (optional), commissionDirection (we_receive | we_pay), commissionRules (e.g. type percent, value), lobIds (optional), ingestionMethods (array), ingestionConfig (object per method), createdAt, updatedAt. Partners are used in ingestion (partnerId), batches, and flow nodes; commission is used for revenue aggregation.
- **Recon types:** Create, read, update, delete recon types. Each has id, tenantId, name, code, numberOfSides (2 or 3), sideDefinitions (array of { key, label }), createdAt, updatedAt. Recon types define side structure and labels; batches and cycles may reference reconTypeId.
- **Users:** See Section 1. User list/create/update/delete with role, tenantId, lobIds, status. No separate “config approval” workflow; changes are effective immediately and audited.

### 6.4 Acceptance Criteria

- LOB CRUD with name, code, reconLegs (2 or 3), sideLabels; list and detail scoped by tenant.
- Partner CRUD with name, code, logoUrl, commissionDirection, commissionRules, lobIds, ingestionMethods, ingestionConfig; list and detail scoped by tenant.
- Recon type CRUD with name, code, numberOfSides, sideDefinitions; list and detail scoped by tenant.
- User CRUD with email, displayName, role, lobIds, status; list scoped by tenant.

---

## 7. Batches, Files, Transactions, Recon Cycles & Runs

### 7.1 Goals

- Batches group files and transactions; they can be standalone or attached to a recon cycle.
- Files represent one ingested file; transactions are parsed rows with side and reconciliation state.
- Recon cycles represent one “recon job” per LOB (and business date); recon runs represent one matching execution per cycle.

### 7.2 Problems

- Need clear ownership: batch → files, batch → transactions; cycle → batches, cycle → matches/exceptions and recon runs.
- Cycle must be get-or-create by LOB and business date so ingestion can attach consistently.

### 7.3 Solution (What)

- **Batch:** Create with optional partnerId, lobId, reconTypeId, name. Batch has state, matchCount, exceptionCount, fileIds. Batch can be linked to a reconCycleId (at creation or when file is uploaded with lobId). Run matching on batch (batch-scoped or, if batch has reconCycleId, cycle-scoped).
- **File:** List by tenant and optional batchId. Upload creates file and optionally batch and transactions; file has batchId, type/side, originalFilename, rowCount, status, sourceType.
- **Transaction:** List by batchId or reconCycleId. Fields include batchId, reconCycleId, lobId, side, reconciliationState, externalReference, amount, currency, date, rawData, fileId, rowIndex.
- **Recon cycle:** Get-or-create by lobId and optional reconTypeId, businessDate (default today). Cycle has id, tenantId, lobId, reconTypeId, businessDate, status, createdAt, updatedAt. Create cycle explicitly via POST; ingestion get-or-creates when lobId is provided. List cycles with optional lobId, businessDate; detail includes progress and lastRun; run matching via POST run-matching.
- **Recon run:** Created when cycle matching runs; has id, reconCycleId, triggerType, startedAt, finishedAt, state, matchCount, exceptionCount, transactionsProcessed. Stored for audit and “last run” display.

### 7.4 Acceptance Criteria

- Batch create and get; batch can have reconCycleId; run-matching on batch uses cycle when reconCycleId is set.
- File list and upload; upload can create batch and transactions and attach to cycle.
- Transaction list by batchId or reconCycleId with reconciliationState.
- Recon cycle get-or-create by lobId and business date; list, get, progress, flow, run-matching endpoints behave as specified.
- Recon run record created on cycle run with counts and state.

---

## 8. Revenue & Reporting

### 8.1 Goals

- Aggregate revenue and commission from matched transactions and partner commission rules.
- Support filtering by LOB, partner, and date range for summary and by-LOB / by-partner views.

### 8.2 Problems

- Revenue must be derived from reconciled data (matches) and partner commission direction and rules; we_receive vs we_pay must be separated.

### 8.3 Solution (What)

- **Revenue aggregation:** Consider batches in matched or ingested state; filter by tenant, optional lobId, partnerId, dateFrom, dateTo. From matches in those batches: sum transaction amount as totalReconciled; for each match, apply partner commission (from batch’s partner) as percent of amount; sum commission into commissionReceive (we_receive) or commissionPay (we_pay). Net = commissionReceive − commissionPay. Exceptions in Closed state can be included in reconciled amounts if design specifies; current implementation uses only matches.
- **Summary endpoint:** Returns totalReconciled, commissionReceive, commissionPay, net for the given filters (lobId, partnerId, dateFrom, dateTo).
- **By-LOB:** For each LOB, return same metrics (lobId, lobName, totalReconciled, commissionReceive, commissionPay, net) with optional partner filter.
- **By-partner:** For each partner, return same metrics (partnerId, partnerName, direction We receive/We pay, totals) with optional LOB filter.

### 8.4 Acceptance Criteria

- Revenue summary returns totalReconciled, commissionReceive, commissionPay, net for filters.
- By-LOB and by-partner endpoints return per-entity metrics with correct commission direction and rules applied.

---

## 9. Audit Logging

### 9.1 Goals

- Provide an immutable record of who did what, to which entity, and when.
- Cover ingestion, matching, exception updates, and (where implemented) config changes.

### 9.2 Problems

- Compliance and operations require traceability of state-changing actions without allowing alteration or deletion of audit records.

### 9.3 Solution (What)

- **Audit event:** Each event has id, tenantId, actorId, action, entityType, entityId, payload (optional object), createdAt. Events are append-only; no update or delete by application.
- **Actions logged:** File upload (file_uploaded: file id, batchId, rowCount, reconCycleId); ingestion methods (ingestion_manual, ingestion_email, ingestion_sftp_poll, ingestion_website_crawling with file id and context); matching trigger failure (matching_trigger_failed for recon_cycle); batch matching run (batch_matching_run: batch id, result); recon cycle matching run (recon_cycle_matching_run: cycle id, result); exception update (exception_updated: exception id, state/proposal/updates). Config changes (LOB, partner, recon type, user) are not explicitly logged in the current audit service calls; requirement is that such changes are auditable (implementation may add audit calls).
- **Query:** Audit store is keyed by id; filtering by tenant, time range, actor, action, entity type/id is a product requirement for an audit log viewer or API; persistence and query interface are implementation concerns.

### 9.4 Acceptance Criteria

- Every state-changing action listed above produces an audit record with tenantId, actorId, action, entityType, entityId, and relevant payload.
- Audit records are append-only; no application-level edit or delete.
- Config changes (LOB, partner, recon type, user) are required to be auditable (who changed what, when).

---

## 10. Tolerance & Matching Rules (Current Scope)

### 10.1 Goals

- Amounts that differ within a defined tolerance are treated as matching.
- Matching is deterministic and repeatable for the same input.

### 10.2 Problems

- Floating-point and rounding differences between systems must not create false exceptions.

### 10.3 Solution (What)

- **Tolerance:** A single numeric amount tolerance (e.g. 0.01) is applied globally. Two amounts match if |amount1 − amount2| ≤ tolerance.
- **Matching rules:** No configurable rule sets in the current implementation. Matching is by (1) normalized external reference equality and (2) amount within tolerance. No per-recon-type or per-tenant rule configuration; no explicit “rule_used” on match record beyond the implicit reference+amount logic.

### 10.4 Acceptance Criteria

- Two records with the same reference and amounts within the defined tolerance are matched.
- Two records with same reference but amounts outside tolerance produce an amount-mismatch or unmatched exception as defined in Matching (Section 3).

---

## Document Control

- **Source:** Derived from ReconSense backend and frontend source code.
- **Excludes:** Sample/seed data; implementation detail (how); UI descriptions.
- **Format:** Goals, Problems, Solution (what), Acceptance criteria per section.
